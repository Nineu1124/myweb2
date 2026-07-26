"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { AccessTransitionPhase } from "./AccessTransitionContext";
import NineuEmblem from "./NineuEmblem";
import { WORLDS, getWorld, type WorldId } from "./worlds";

type WorldConsoleProps = {
  open: boolean;
  activeId: WorldId;
  onSelect: (id: WorldId) => void;
  onClose: () => void;
  onAccess: () => void;
};

const RESTING_SLOTS = ["north-west", "north-east", "south-west"] as const;
type RestingSlot = (typeof RESTING_SLOTS)[number];
type WorldSlot = RestingSlot | "dial";
type WorldSlotMap = ReadonlyMap<WorldId, WorldSlot>;

const CONSOLE_PIPELINE = [
  ["01", "IDEA", "CAPTURED"],
  ["02", "BUILD", "ROUTED"],
  ["03", "VERIFY", "LOCKED"],
  ["04", "SHIP", "READY"],
] as const;

function createWorldSlots(activeId: WorldId): WorldSlotMap {
  const otherWorlds = WORLDS.filter((world) => world.id !== activeId);
  return new Map<WorldId, WorldSlot>([
    [activeId, "dial"],
    ...otherWorlds.map(
      (world, index) =>
        [world.id, RESTING_SLOTS[index]] as [WorldId, RestingSlot],
    ),
  ]);
}

function placeActiveWorldInDial(
  currentSlots: WorldSlotMap,
  activeId: WorldId,
): WorldSlotMap {
  const activeSlot = currentSlots.get(activeId);
  if (activeSlot === "dial") return currentSlots;

  const dialWorld = WORLDS.find(
    (world) => currentSlots.get(world.id) === "dial",
  );
  if (!activeSlot || !dialWorld) return createWorldSlots(activeId);

  const nextSlots = new Map(currentSlots);
  nextSlots.set(dialWorld.id, activeSlot);
  nextSlots.set(activeId, "dial");
  return nextSlots;
}

export function WorldConsole({
  open,
  activeId,
  onSelect,
  onClose,
  onAccess,
}: WorldConsoleProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const switchTimerRef = useRef<number | null>(null);
  const enteringTimerRef = useRef<number | null>(null);
  const enteringFrameRef = useRef<number | null>(null);
  const switchingRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const preloadedImagesRef = useRef<HTMLImageElement[]>([]);
  const [switching, setSwitching] = useState(false);
  const [entering, setEntering] = useState(false);
  const [slotByWorld, setSlotByWorld] = useState<WorldSlotMap>(() =>
    createWorldSlots(activeId),
  );
  const activeWorld = getWorld(activeId);

  const slots = useMemo(() => {
    return placeActiveWorldInDial(slotByWorld, activeId);
  }, [activeId, slotByWorld]);

  const isEntering = open && entering;

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      reducedMotionRef.current = motionQuery.matches;
    };
    syncPreference();
    motionQuery.addEventListener("change", syncPreference);
    return () => motionQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!open) {
      preloadedImagesRef.current = [];
      return;
    }

    const warmImageCache = () => {
      preloadedImagesRef.current = WORLDS.map((world) => {
        const image = new Image();
        image.decoding = "async";
        image.fetchPriority = "low";
        image.src = world.consoleImage;
        void image.decode().catch(() => undefined);
        return image;
      });
    };
    const timer = window.setTimeout(warmImageCache, 80);

    return () => {
      window.clearTimeout(timer);
      preloadedImagesRef.current = [];
    };
  }, [open]);

  const resetConsoleMotion = useCallback(() => {
    switchingRef.current = false;
    setSwitching(false);
    setEntering(false);

    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
    if (enteringTimerRef.current !== null) {
      window.clearTimeout(enteringTimerRef.current);
      enteringTimerRef.current = null;
    }
    if (enteringFrameRef.current !== null) {
      window.cancelAnimationFrame(enteringFrameRef.current);
      enteringFrameRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    resetConsoleMotion();
    onClose();
  }, [onClose, resetConsoleMotion]);

  useEffect(() => {
    if (!open) return;

    enteringFrameRef.current = window.requestAnimationFrame(() => {
      setEntering(true);
      enteringFrameRef.current = null;
    });
    enteringTimerRef.current = window.setTimeout(
      () => {
        setEntering(false);
        enteringTimerRef.current = null;
      },
      reducedMotionRef.current ? 80 : 1240,
    );

    return () => {
      if (enteringTimerRef.current !== null) {
        window.clearTimeout(enteringTimerRef.current);
        enteringTimerRef.current = null;
      }
      if (enteringFrameRef.current !== null) {
        window.cancelAnimationFrame(enteringFrameRef.current);
        enteringFrameRef.current = null;
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    window.requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute("hidden"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (!document.documentElement.dataset.accessTransition) previousFocus?.focus();
    };
  }, [handleClose, open]);

  useEffect(
    () => () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
      if (enteringTimerRef.current !== null) {
        window.clearTimeout(enteringTimerRef.current);
      }
      if (enteringFrameRef.current !== null) {
        window.cancelAnimationFrame(enteringFrameRef.current);
      }
    },
    [],
  );

  const selectWorld = useCallback((id: WorldId): boolean => {
    if (id === activeId) return false;

    const targetSlot = slots.get(id);
    if (!targetSlot || targetSlot === "dial") return false;

    switchingRef.current = true;
    setSwitching(true);
    setSlotByWorld(() => {
      const nextSlots = new Map(slots);
      nextSlots.set(activeId, targetSlot);
      nextSlots.set(id, "dial");
      return nextSlots;
    });
    onSelect(id);
    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
    }
    const switchDelay = reducedMotionRef.current ? 20 : 520;
    switchTimerRef.current = window.setTimeout(
      () => {
        switchingRef.current = false;
        setSwitching(false);
        switchTimerRef.current = null;
      },
      switchDelay,
    );
    return true;
  }, [activeId, onSelect, slots]);

  const moveSelection = useCallback((
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % WORLDS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + WORLDS.length) % WORLDS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = WORLDS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const next = WORLDS[nextIndex];
    if (selectWorld(next.id)) {
      dialogRef.current
        ?.querySelector<HTMLButtonElement>(`[data-world-tab="${next.id}"]`)
        ?.focus();
    }
  }, [selectWorld]);

  if (!open) return null;

  return (
    <section
      className={`world-console-overlay console-performance${isEntering ? " is-entering" : ""}${switching ? " is-switching" : ""}`}
      data-console-state={
        switching ? "switching" : isEntering ? "entering" : "ready"
      }
      style={{ "--world-accent": activeWorld.accent } as CSSProperties}
      aria-label="nineu 世界控制台"
      aria-busy={switching}
    >
      <div className="console-dim" aria-hidden="true" />
      <div
        ref={dialogRef}
        id="world-console-dialog"
        className="world-console-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="world-console-title"
      >
        <button
          ref={closeRef}
          type="button"
          className="console-close"
          onClick={handleClose}
          aria-label="关闭世界控制台"
        >
          <span aria-hidden="true">◀</span>
          <b>[返回]</b>
          <small>/ CLOSE</small>
        </button>

        <article
          className="world-dossier"
          data-enter-stage="dossier"
          aria-live="polite"
        >
          <header>
            <span>{activeWorld.name}</span>
            <i aria-hidden="true" />
            <span>{activeWorld.channel.split(" / ")[0]}</span>
            <i aria-hidden="true" />
            <strong id="world-console-title">{activeWorld.english}</strong>
            <span className="dossier-live-state">
              <i aria-hidden="true" /> NODE ONLINE
            </span>
          </header>

          <div className="dossier-visual">
            {/* Vinext/Cloudflare serves this static asset directly. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeWorld.consoleImage}
              alt=""
              width="1920"
              height="1080"
              style={{ objectPosition: activeWorld.imagePosition }}
              decoding="async"
              fetchPriority="high"
            />
            <span className="dossier-grid" aria-hidden="true" />
            <span className="dossier-scan" aria-hidden="true" />
            <p>
              <small>{`${activeWorld.code} // SIGNAL ACQUIRED`}</small>
              <b>{activeWorld.name}</b>
              <span>{activeWorld.summary}</span>
            </p>
          </div>

          <div className="dossier-copy">
            <p>{activeWorld.detail}</p>
            <dl>
              <div>
                <dt>CHANNEL</dt>
                <dd>{activeWorld.channel}</dd>
              </div>
              <div>
                <dt>METRIC</dt>
                <dd>{activeWorld.metric}</dd>
              </div>
              <div>
                <dt>SYNC</dt>
                <dd>{activeWorld.date}</dd>
              </div>
            </dl>
            <div className="dossier-pipeline" aria-label="执行链状态">
              {CONSOLE_PIPELINE.map(([step, label, state]) => (
                <span key={step}>
                  <small>{step}</small>
                  <b>{label}</b>
                  <em>{state}</em>
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="world-access"
            onClick={onAccess}
            disabled={switching}
            aria-disabled={switching}
          >
            <span>ACCESS</span>
            <i aria-hidden="true" />
            <b aria-hidden="true">→</b>
          </button>
        </article>

        <div
          className="world-map"
          data-enter-stage="map"
          aria-label="世界选择器"
        >
          <div className="world-contours" aria-hidden="true" />
          <svg
            className="console-flow-waves"
            viewBox="0 0 1200 700"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <g className="console-flow-wave-band">
              {Array.from({ length: 18 }, (_, index) => (
                <path
                  key={index}
                  d="M -170 326 C 28 144 180 488 366 314 C 526 164 644 466 806 302 C 960 148 1108 438 1370 254"
                  transform={`translate(0 ${index * 17 - 142})`}
                  style={
                    {
                      "--wave-index": index,
                      opacity: 0.16 + (index % 6) * 0.028,
                    } as CSSProperties
                  }
                />
              ))}
            </g>
          </svg>
          <div className="world-coordinate" aria-hidden="true">
            <span>AZ 112.4</span>
            <span>EL 026.7</span>
            <span>LOCKED</span>
          </div>
          <div className="console-map-index" aria-hidden="true">
            <span>ORBITAL INDEX / 04</span>
            <span>FOCUS ROUTING ACTIVE</span>
          </div>
          <div className="world-network-lines" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="console-telemetry-rack" aria-hidden="true">
            <span><b>CH</b><i />{activeWorld.channel.split(" / ")[0]}</span>
            <span><b>SYNC</b><i />{activeWorld.date.replaceAll(".", "/")}</span>
            <span><b>NODE</b><i />{activeWorld.code}</span>
          </div>
          <aside className="console-world-ledger" aria-label="世界节点状态">
            <header>
              <span>NODE MATRIX</span>
              <b>04 / 04 ONLINE</b>
            </header>
            {WORLDS.map((world) => (
              <div
                key={world.id}
                data-active={world.id === activeId ? "true" : undefined}
              >
                <i aria-hidden="true" style={{ "--ledger-accent": world.accent } as CSSProperties} />
                <b>{world.code}</b>
                <span>{world.name}</span>
                <small>{world.id === activeId ? "ROUTED" : "STANDBY"}</small>
              </div>
            ))}
          </aside>
          <div className="world-tablist" role="tablist" aria-label="选择世界">
            {WORLDS.map((world, index) => {
              const slot = slots.get(world.id) ?? "north-west";
              const selected = world.id === activeId;
              const enterOrder =
                slot === "dial" ? 0 : RESTING_SLOTS.indexOf(slot) + 1;
              return (
                <button
                  key={world.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="selected-world-panel"
                  tabIndex={selected ? 0 : -1}
                  data-world-tab={world.id}
                  data-slot={slot}
                  data-enter-order={enterOrder}
                  className={`world-orb world-orb-${world.id}`}
                  style={
                    {
                      "--orb-accent": world.accent,
                      "--enter-order": enterOrder,
                    } as CSSProperties
                  }
                  onClick={() => selectWorld(world.id)}
                  onKeyDown={(event) => moveSelection(event, index)}
                >
                  <span className="world-orb-shell" aria-hidden="true">
                    <i className="orb-segment-ring" />
                    <span className="orb-ticks" />
                    <span className={`orb-sigil sigil-${world.motif}`}>
                      <i className="sigil-core" />
                      <i className="sigil-axis" />
                      <i className="sigil-mark-a" />
                      <i className="sigil-mark-b" />
                    </span>
                    <span className="orb-orbit orbit-a" />
                    <span className="orb-orbit orbit-b" />
                    <span className="orb-orbit orbit-c" />
                    <span className="orb-data-code">{world.code}</span>
                  </span>
                  <span className="world-orb-label">
                    <small>{world.code}</small>
                    <strong>{world.name}</strong>
                    <em>{world.english}</em>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="selected-world-panel"
            className="world-dial-readout"
            role="tabpanel"
          >
            <span>{activeWorld.name}</span>
            <strong>{activeWorld.channel}</strong>
            <small>SELECTED NODE // READY</small>
          </div>
        </div>

        <p className="console-footnote">
          NINEU / REALITY ENGINE <span>MOVE FOCUS WITH ARROW KEYS</span>
        </p>
      </div>
    </section>
  );
}

export function HoneycombTransition({
  phase,
  worldId,
}: {
  phase: AccessTransitionPhase;
  worldId: WorldId;
}) {
  const world = getWorld(worldId);
  if (phase === "idle") return null;

  return (
    <div
      className="honeycomb-transition"
      data-phase={phase}
      style={{ "--world-accent": world.accent } as CSSProperties}
      role="status"
      aria-live="assertive"
      aria-label={`正在接入${world.name}`}
    >
      <div className="access-void" aria-hidden="true">
        <span className="access-binary" />
        <span className="access-scan" />
      </div>

      <div className="access-loader">
        <NineuEmblem variant="loader" />
        <strong>{world.name}</strong>
        <p>[LOADING] → ACCESS ARCHIVE SYSTEM…</p>
        <span className="loader-wave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
        <small>N-1124 // IDEA · BUILD · SHIP · REALITY</small>
      </div>

      <HexField />
    </div>
  );
}

function HexField() {
  const rows = 10;
  const columns = 18;

  return (
    <div className="hex-field" aria-hidden="true">
      {Array.from({ length: rows }, (_, row) => (
        <span className="hex-row" key={row}>
          {Array.from({ length: columns }, (_, column) => {
            const distance =
              Math.abs(column - (columns - 1) / 2) * 13 +
              Math.abs(row - (rows - 1) / 2) * 24;
            return (
              <i
                className="hex-cell"
                key={column}
                style={{ "--hex-delay": `${Math.round(distance)}ms` } as CSSProperties}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
}
