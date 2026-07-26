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
} from "./AccessTransitionContext";
import { HoneycombTransition } from "./WorldConsole";
import type { WorldId } from "./worlds";

export default function AccessTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<AccessTransitionPhase>("idle");
  const [worldId, setWorldId] = useState<WorldId>("soup");
  const phaseRef = useRef<AccessTransitionPhase>("idle");
  const busy = phase !== "idle";

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const beginAccess = useCallback((nextWorldId: WorldId) => {
    if (phaseRef.current !== "idle") return;
    phaseRef.current = "seal";
    setWorldId(nextWorldId);
    setPhase("seal");
  }, []);

  const markTargetReady = useCallback(() => {
    if (phaseRef.current !== "routing") return;
    phaseRef.current = "release";
    setPhase("release");
  }, []);

  useEffect(() => {
    if (phase === "idle" || phase === "routing") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion
      ? phase === "loading"
        ? 260
        : 100
      : phase === "seal"
        ? 920
        : phase === "loading"
          ? 1120
          : 980;

    const timer = window.setTimeout(() => {
      if (phase === "seal") {
        setPhase("loading");
      } else if (phase === "loading") {
        setPhase("routing");
      } else if (phase === "release") {
        setPhase("idle");
        window.requestAnimationFrame(() => {
          document.getElementById("archive-main-content")?.focus();
        });
      }
    }, duration);

    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "routing") return;
    router.push(`/archive/?world=${worldId}`);
    const watchdog = window.setTimeout(
      markTargetReady,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 420 : 2400,
    );
    return () => window.clearTimeout(watchdog);
  }, [markTargetReady, phase, router, worldId]);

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
    () => ({ phase, busy, worldId, beginAccess, markTargetReady }),
    [phase, busy, worldId, beginAccess, markTargetReady],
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
      <HoneycombTransition phase={phase} worldId={worldId} />
    </AccessTransitionContext.Provider>
  );
}
