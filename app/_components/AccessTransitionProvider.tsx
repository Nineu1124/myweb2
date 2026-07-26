"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AccessTransitionContext,
  type AccessTransitionContextValue,
  type AccessTransitionPhase,
  type TransitTarget,
} from "./AccessTransitionContext";
import ApproachTransition from "./ApproachTransition";
import BootSequence from "./BootSequence";
import { getWorld, type WorldId } from "./worlds";

export default function AccessTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<AccessTransitionPhase>("idle");
  const [worldId, setWorldId] = useState<WorldId>("soup");
  const [target, setTarget] = useState<TransitTarget | null>(null);
  const phaseRef = useRef<AccessTransitionPhase>("idle");
  const busy = phase !== "idle";

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const beginTransit = useCallback((nextTarget: TransitTarget) => {
    if (phaseRef.current !== "idle") return;
    phaseRef.current = "seal";
    setTarget(nextTarget);
    setPhase("seal");
  }, []);

  const beginAccess = useCallback(
    (nextWorldId: WorldId) => {
      const world = getWorld(nextWorldId);
      setWorldId(nextWorldId);
      // The console's active world orb is this path's shared element, so the
      // archive jump launches from the orb the visitor was looking at.
      const orb = document.querySelector<HTMLElement>(`.world-orb-${nextWorldId}`);
      const rect = orb?.getBoundingClientRect();
      beginTransit({
        href: `/archive/?world=${nextWorldId}`,
        label: world.name,
        origin:
          rect && rect.width > 0
            ? {
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height,
                sprite: world.consoleImage,
              }
            : undefined,
      });
    },
    [beginTransit],
  );

  const markTargetReady = useCallback(() => {
    if (phaseRef.current !== "routing") return;
    phaseRef.current = "release";
    setPhase("release");
  }, []);

  useEffect(() => {
    if (phase === "idle" || phase === "routing") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Must stay in sync with the phase choreography in app/styles/approach.css.
    const duration = reducedMotion
      ? phase === "loading"
        ? 220
        : 100
      : phase === "seal"
        ? 620
        : phase === "loading"
          ? 520
          : 760;

    const timer = window.setTimeout(() => {
      // Re-check the live phase: a popstate cancel can land between this
      // timer being scheduled and firing, and advancing anyway would strand
      // the machine in routing with no target — an absorbing state that
      // leaves the whole site inert until reload.
      if (phaseRef.current !== phase) return;
      if (phase === "seal") {
        setPhase("loading");
      } else if (phase === "loading") {
        setPhase("routing");
      } else if (phase === "release") {
        setPhase("idle");
      }
    }, duration);

    return () => window.clearTimeout(timer);
  }, [phase]);

  // Focus lands on the destination only after the idle commit has removed
  // inert from the route layer — focusing from the phase timer would race
  // React's commit and be silently rejected.
  const releasedRef = useRef(false);
  useEffect(() => {
    if (phase === "release") {
      releasedRef.current = true;
      return;
    }
    if (phase !== "idle" || !releasedRef.current) return;
    releasedRef.current = false;
    const landing =
      document.getElementById("archive-main-content") ??
      document.getElementById("main-content");
    landing?.focus();
  }, [phase]);

  // Browser back/forward during a transition wins: cancel the phase machine
  // instead of hijacking the navigation with a delayed router.push.
  useEffect(() => {
    if (!busy) return;
    const cancel = () => {
      phaseRef.current = "idle";
      setPhase("idle");
      setTarget(null);
    };
    window.addEventListener("popstate", cancel);
    return () => window.removeEventListener("popstate", cancel);
  }, [busy]);

  useEffect(() => {
    // Routing without a destination has no way to finish on its own: nothing
    // navigates, so nothing mounts, so markTargetReady is never called. Bail
    // out rather than leave the route layer inert forever.
    if (phase === "routing" && !target) {
      const escape = window.setTimeout(() => {
        phaseRef.current = "idle";
        setPhase("idle");
      }, 0);
      return () => window.clearTimeout(escape);
    }
    if (phase !== "routing" || !target) return;
    router.push(target.href);
    // Destinations call markTargetReady on mount; this only covers the case
    // where that signal never arrives.
    const watchdog = window.setTimeout(
      markTargetReady,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 420 : 2400,
    );
    return () => window.clearTimeout(watchdog);
  }, [markTargetReady, phase, router, target]);

  useEffect(() => {
    if (!busy) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.accessTransition = "busy";
    return () => {
      document.body.style.overflow = previousOverflow;
      delete document.documentElement.dataset.accessTransition;
    };
  }, [busy]);

  const contextValue = useMemo<AccessTransitionContextValue>(
    () => ({ phase, busy, worldId, target, beginAccess, beginTransit, markTargetReady }),
    [phase, busy, worldId, target, beginAccess, beginTransit, markTargetReady],
  );

  return (
    <AccessTransitionContext.Provider value={contextValue}>
      <div
        className="route-layer"
        inert={busy ? true : undefined}
        aria-busy={busy}
      >
        {children}
      </div>
      <ApproachTransition
        phase={phase}
        label={target?.label ?? ""}
        href={target?.href ?? ""}
        origin={target?.origin}
      />
      {/* Persistent live region: text changes are announced reliably, unlike
          a live region that mounts together with its content. */}
      <div className="sr-only" role="status">
        {busy && target ? `正在接入${target.label}` : ""}
      </div>
      <BootSequence />
    </AccessTransitionContext.Provider>
  );
}
