"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import "../styles/archive-grid.css";
import { markPort } from "../_lib/ship-log";
import { useAccessTransition } from "./AccessTransitionContext";
import NineuEmblem from "./NineuEmblem";
import { WORLDS, type WorldLink } from "./worlds";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function DirectoryLink({ item }: { item: WorldLink }) {
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noreferrer">
        {item.label}
        <span aria-hidden="true">↗</span>
      </a>
    );
  }

  return (
    <Link href={item.href}>
      {item.label}
      <span aria-hidden="true">→</span>
    </Link>
  );
}

function DatabaseDirectory({
  open,
  selectedIndex,
  onSelect,
  onEnter,
  onClose,
  dialogRef,
  closeButtonRef,
}: {
  open: boolean;
  selectedIndex: number;
  onSelect: (index: number) => void;
  onEnter: (index: number) => void;
  onClose: () => void;
  dialogRef: React.RefObject<HTMLDivElement | null>;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const selectedWorld = WORLDS[selectedIndex];

  useEffect(() => {
    if (!open) return;

    let attempts = 0;
    const ensureDialogFocus = () => {
      if (dialogRef.current?.contains(document.activeElement)) return true;
      closeButtonRef.current?.focus({ preventScroll: true });
      return Boolean(dialogRef.current?.contains(document.activeElement));
    };
    ensureDialogFocus();
    const focusFrame = window.requestAnimationFrame(ensureDialogFocus);
    const focusGuard = window.setInterval(() => {
      attempts += 1;
      if (ensureDialogFocus() || attempts >= 20) {
        window.clearInterval(focusGuard);
      }
    }, 100);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.clearInterval(focusGuard);
    };
  }, [closeButtonRef, dialogRef, open]);

  const onBackdropMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const onDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter(
      (element) =>
        !element.hasAttribute("disabled") && element.getClientRects().length > 0,
    );
    if (focusable.length === 0) return;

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

  return (
    <div
      className={`archive-directory-overlay${open ? " is-open" : ""}`}
      aria-hidden={!open}
      onMouseDown={onBackdropMouseDown}
    >
      <div
        ref={dialogRef}
        className="archive-directory"
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-directory-title"
        onKeyDown={onDialogKeyDown}
      >
        <header className="directory-header">
          <div>
            <small>NINEU DATABASE / INDEX_04</small>
            <h2 id="archive-directory-title">WORLD DIRECTORY</h2>
          </div>
          <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="关闭数据库目录">
            <span>CLOSE</span>
            <i aria-hidden="true">×</i>
          </button>
        </header>

        <div className="directory-body">
          <nav className="directory-worlds" aria-label="选择档案世界">
            {WORLDS.map((world, index) => (
              <button
                key={world.id}
                type="button"
                className={index === selectedIndex ? "is-active" : ""}
                aria-pressed={index === selectedIndex}
                onClick={() => onSelect(index)}
              >
                <small>{world.archiveCode}</small>
                <strong>{world.english}</strong>
                <span>{world.name}</span>
                <i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
              </button>
            ))}
          </nav>

          <div className="directory-dataset" key={selectedWorld.id}>
            <div className="dataset-heading">
              <span>{selectedWorld.coordinate}</span>
              <strong>{selectedWorld.status}</strong>
            </div>

            <section>
              <h3><span>01</span> RECORDS</h3>
              <ul>
                {selectedWorld.records.map((record) => <li key={record}>{record}</li>)}
              </ul>
            </section>

            <section>
              <h3><span>02</span> PROJECTS</h3>
              <ul>
                {selectedWorld.projects.map((project) => <li key={project}>{project}</li>)}
              </ul>
            </section>

            <section>
              <h3><span>03</span> NOTES</h3>
              <ul>
                {selectedWorld.notes.map((note) => <li key={note}>{note}</li>)}
              </ul>
            </section>

            <section className="dataset-links">
              <h3><span>04</span> LINKS</h3>
              <div>
                {selectedWorld.links.map((item) => <DirectoryLink key={item.label} item={item} />)}
              </div>
            </section>

            <button
              type="button"
              className="dataset-enter"
              onClick={() => onEnter(selectedIndex)}
            >
              ENTER WORLD
              <span>{selectedWorld.english}</span>
              <i aria-hidden="true">→</i>
            </button>
          </div>
        </div>

        <footer className="directory-footer">
          <span>ESC // CLOSE DATABASE</span>
          <button type="button" onClick={() => onEnter(selectedIndex)}>
            ENTER {selectedWorld.english}
            <i aria-hidden="true">→</i>
          </button>
          <span>{String(selectedIndex + 1).padStart(2, "0")} / {String(WORLDS.length).padStart(2, "0")}</span>
        </footer>
      </div>
    </div>
  );
}

export default function ArchiveExperience() {
  const { markTargetReady } = useAccessTransition();
  const [activeIndex, setActiveIndex] = useState(0);
  const [directoryIndex, setDirectoryIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [queryResolved, setQueryResolved] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });
  const pointerFrameRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const wheelAccumulatorRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const compactQueryRef = useRef<MediaQueryList | null>(null);
  const wheelTimerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const selectWorld = useCallback((nextIndex: number) => {
    setActiveIndex(Math.max(0, Math.min(WORLDS.length - 1, nextIndex)));
  }, []);

  useEffect(() => {
    const requestedWorld = new URLSearchParams(window.location.search).get("world");
    const requestedIndex = WORLDS.findIndex((world) => world.id === requestedWorld);
    if (requestedIndex >= 0) {
      setActiveIndex(requestedIndex);
      setDirectoryIndex(requestedIndex);
    }
    const readyFrame = window.requestAnimationFrame(() => setQueryResolved(true));
    return () => window.cancelAnimationFrame(readyFrame);
  }, []);

  const activeWorld = WORLDS[activeIndex];

  useEffect(() => {
    if (!queryResolved) return;
    const image = rootRef.current?.querySelector<HTMLImageElement>(
      `.archive-scene[data-scene="${activeWorld.id}"] img`,
    );
    if (!image) {
      markTargetReady();
      return;
    }

    let cancelled = false;
    const ready = () => {
      if (!cancelled) markTargetReady();
    };
    const fallback = window.setTimeout(ready, 1800);

    if (image.complete) {
      image.decode().catch(() => undefined).finally(ready);
    } else {
      image.addEventListener("load", ready, { once: true });
      image.addEventListener("error", ready, { once: true });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      image.removeEventListener("load", ready);
      image.removeEventListener("error", ready);
    };
  }, [activeWorld.id, markTargetReady, queryResolved]);

  useEffect(() => {
    if (!queryResolved) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("world") === activeWorld.id) return;
    url.searchParams.set("world", activeWorld.id);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [activeWorld.id, queryResolved]);

  // The world actually settled on becomes the ship's log's last port of call.
  useEffect(() => {
    if (!queryResolved) return;
    markPort(activeWorld.id);
  }, [activeWorld.id, queryResolved]);

  const renderParallax = useCallback(function renderParallaxFrame() {
    const current = pointerCurrentRef.current;
    const target = pointerTargetRef.current;
    current.x += (target.x - current.x) * 0.09;
    current.y += (target.y - current.y) * 0.09;

    const root = rootRef.current;
    if (root) {
      root.style.setProperty("--archive-bg-x", `${(-current.x * 48).toFixed(2)}px`);
      root.style.setProperty("--archive-bg-y", `${(-current.y * 32).toFixed(2)}px`);
      root.style.setProperty("--archive-mid-x", `${(-current.x * 22).toFixed(2)}px`);
      root.style.setProperty("--archive-mid-y", `${(-current.y * 14).toFixed(2)}px`);
      root.style.setProperty("--archive-card-x", `${(current.x * 9).toFixed(2)}px`);
      root.style.setProperty("--archive-card-y", `${(current.y * 6).toFixed(2)}px`);
      root.style.setProperty("--archive-ui-x", `${(current.x * 5).toFixed(2)}px`);
      root.style.setProperty("--archive-ui-y", `${(current.y * 3).toFixed(2)}px`);
      root.style.setProperty("--archive-grid-x", `${(50 + current.x * 50).toFixed(2)}%`);
      root.style.setProperty("--archive-grid-y", `${(50 + current.y * 50).toFixed(2)}%`);
    }

    const unsettled =
      Math.abs(target.x - current.x) > 0.002 ||
      Math.abs(target.y - current.y) > 0.002;
    if (unsettled) {
      pointerFrameRef.current = window.requestAnimationFrame(renderParallaxFrame);
    } else {
      pointerFrameRef.current = 0;
    }
  }, []);

  const requestParallaxFrame = useCallback(() => {
    if (reducedMotionRef.current || pointerFrameRef.current) return;
    pointerFrameRef.current = window.requestAnimationFrame(renderParallax);
  }, [renderParallax]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    window.requestAnimationFrame(() => {
      (lastFocusedRef.current ?? menuButtonRef.current)?.focus();
    });
  }, []);

  const openMenu = () => {
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : menuButtonRef.current;
    setDirectoryIndex(activeIndex);
    setMenuOpen(true);
  };

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      reducedMotionRef.current = motionQuery.matches;
      if (motionQuery.matches) {
        window.cancelAnimationFrame(pointerFrameRef.current);
        pointerFrameRef.current = 0;
        pointerTargetRef.current = { x: 0, y: 0 };
        pointerCurrentRef.current = { x: 0, y: 0 };
        rootRef.current?.style.removeProperty("--archive-bg-x");
        rootRef.current?.style.removeProperty("--archive-bg-y");
        rootRef.current?.style.removeProperty("--archive-mid-x");
        rootRef.current?.style.removeProperty("--archive-mid-y");
        rootRef.current?.style.removeProperty("--archive-card-x");
        rootRef.current?.style.removeProperty("--archive-card-y");
        rootRef.current?.style.removeProperty("--archive-ui-x");
        rootRef.current?.style.removeProperty("--archive-ui-y");
        rootRef.current?.style.removeProperty("--archive-grid-x");
        rootRef.current?.style.removeProperty("--archive-grid-y");
      }
    };

    onMotionChange();
    motionQuery.addEventListener("change", onMotionChange);
    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      window.cancelAnimationFrame(pointerFrameRef.current);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    // Lock both elements, not just body. route-scroll.css gives
    // `html:has(.archive-experience)` overflow-y:auto on this route, which makes
    // the root element the scroll container — and once the root is not `visible`,
    // body's overflow no longer propagates to the viewport, so locking body alone
    // does nothing. Harmless where body is still the propagation source.
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;
    const previousRootOverflow = root.style.overflow;
    document.body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      root.style.overflow = previousRootOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeMenu, menuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (menuOpen || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches("input, textarea, select, [contenteditable='true']") ||
          target.closest("[contenteditable='true']"))
      ) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        selectWorld(activeIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectWorld(activeIndex - 1);
      } else if (/^[1-4]$/.test(event.key)) {
        event.preventDefault();
        selectWorld(Number(event.key) - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, menuOpen, selectWorld]);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    const swipeEnabled =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(max-width: 720px)").matches;
    if (!swipeEnabled) return;
    if (
      event.target instanceof Element &&
      event.target.closest("a, button")
    ) {
      return;
    }
    swipeStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (
      reducedMotionRef.current ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(max-width: 720px)").matches
    ) {
      return;
    }
    const viewportWidth = Math.max(1, window.innerWidth);
    const viewportHeight = Math.max(1, window.innerHeight);
    pointerTargetRef.current = {
      x: (event.clientX / viewportWidth - 0.5) * 2,
      y: (event.clientY / viewportHeight - 0.5) * 2,
    };
    requestParallaxFrame();
  };

  const onPointerLeave = () => {
    swipeStartRef.current = null;
    pointerTargetRef.current = { x: 0, y: 0 };
    requestParallaxFrame();
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || menuOpen) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    selectWorld(activeIndex + (dx < 0 ? 1 : -1));
  };

  const onWheel = (event: WheelEvent) => {
    const horizontalDelta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY) * 0.72
        ? event.deltaX
        : event.shiftKey
          ? event.deltaY
          : 0;
    if (horizontalDelta === 0) return;

    // Always claim horizontal scrolls — even with the directory open, a
    // trackpad swipe must not turn into browser back/forward navigation.
    event.preventDefault();
    if (menuOpen || compactQueryRef.current?.matches) return;
    if (wheelLockedRef.current) return;
    wheelAccumulatorRef.current += horizontalDelta;
    if (Math.abs(wheelAccumulatorRef.current) < 56) return;

    const direction = wheelAccumulatorRef.current > 0 ? 1 : -1;
    wheelAccumulatorRef.current = 0;
    wheelLockedRef.current = true;
    selectWorld(activeIndex + direction);
    wheelTimerRef.current = window.setTimeout(() => {
      wheelAccumulatorRef.current = 0;
      wheelLockedRef.current = false;
    }, reducedMotionRef.current ? 80 : 920);
  };

  const onWheelRef = useRef(onWheel);
  useEffect(() => {
    onWheelRef.current = onWheel;
  });

  useEffect(() => {
    compactQueryRef.current = window.matchMedia("(max-width: 720px)");
  }, []);

  // React delegates wheel as a passive listener, which ignores preventDefault()
  // and lets horizontal trackpad scrolls trigger browser back/forward. Bind a
  // non-passive native listener instead.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const handler = (event: WheelEvent) => onWheelRef.current(event);
    node.addEventListener("wheel", handler, { passive: false });
    return () => node.removeEventListener("wheel", handler);
  }, []);

  return (
    <main
      ref={rootRef}
      id="archive-main-content"
      tabIndex={-1}
      className={`archive-experience${queryResolved ? " is-query-ready" : ""}`}
      data-phase="archive"
      data-world={activeWorld.id}
      style={
        {
          "--archive-accent": activeWorld.accent,
          "--archive-accent-rgb": activeWorld.accentRgb,
          "--archive-index": activeIndex,
        } as CSSProperties
      }
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStartRef.current = null;
      }}
      onPointerLeave={onPointerLeave}
    >
      <p className="sr-only archive-deep-status" aria-live="polite" aria-atomic="true">
        深层档案已切换到 {activeWorld.english} {activeWorld.name}
      </p>

      <div className="archive-visual" aria-hidden="true">
        <div className="archive-scene-track">
          {WORLDS.map((world, index) => (
            <figure
              key={world.id}
              className={`archive-scene${index === activeIndex ? " is-active" : ""}`}
              data-scene={world.id}
            >
              {/* Static export avoids the Vinext image-optimization endpoint. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={world.archiveImage}
                width="1920"
                height="1080"
                alt=""
                draggable={false}
                style={{ objectPosition: world.imagePosition }}
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
              <i className="archive-scene-haze" />
            </figure>
          ))}
        </div>
        <div className="archive-world-tint" />
        <div className="archive-noise" />
        <div className="archive-grid" />
        <div className="archive-telemetry" aria-hidden="true">
          <span className="telemetry-ring"><i /><i /><i /></span>
          <p>
            <small>{activeWorld.archiveCode} / LIVE FIELD</small>
            <strong>{activeWorld.archiveTitle}</strong>
            <span>{activeWorld.records.length} SIGNALS INDEXED</span>
          </p>
        </div>
      </div>

      <header className="archive-topbar">
        <Link href="/" className="archive-brand" aria-label="返回 nineu 首页">
          <NineuEmblem className="archive-emblem" variant="brand" />
          <span>
            <strong>nineu</strong>
            <small>PERSONAL DEEP ARCHIVE / N-1124</small>
          </span>
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="archive-menu-button"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onClick={openMenu}
        >
          <span>MENU</span>
          <i aria-hidden="true"><b /><b /><b /></i>
        </button>
      </header>

      <section className="archive-stage" aria-live="polite">
        <article className="archive-record-card" key={activeWorld.id}>
          <header>
            <p><span>{activeWorld.archiveCode}</span> / ACTIVE RECORD</p>
            <i aria-hidden="true">{String(activeIndex + 1).padStart(2, "0")}</i>
          </header>

          <div className="record-title">
            <small>{activeWorld.coordinate}</small>
            <h1>{activeWorld.english}<span>{activeWorld.name}</span></h1>
          </div>

          <p className="record-statement">{activeWorld.summary}</p>
          <p className="record-description">{activeWorld.detail}</p>

          <dl className="record-metadata">
            <div>
              <dt>STATUS</dt>
              <dd><i aria-hidden="true" /> {activeWorld.status}</dd>
            </div>
            <div>
              <dt>SECTOR</dt>
              <dd>{activeWorld.coordinate}</dd>
            </div>
            <div>
              <dt>RECORDS</dt>
              <dd>{String(activeWorld.records.length).padStart(2, "0")} FILES</dd>
            </div>
            <div>
              <dt>ACCESS</dt>
              <dd>PUBLIC / READ</dd>
            </div>
          </dl>

          <div className="record-actions">
            <button type="button" onClick={openMenu}>OPEN DATABASE</button>
            <DirectoryLink item={activeWorld.links[0]} />
          </div>
        </article>

        <section className="archive-terminal" key={`${activeWorld.id}-terminal`} aria-label={`${activeWorld.english} 终端片段`}>
          <header>
            <span><i /> <i /> <i /></span>
            <b>TERMINAL_{String(activeIndex + 1).padStart(2, "0")}</b>
            <small>LIVE</small>
          </header>
          <pre className="terminal-type" key={activeWorld.id}>
            {activeWorld.terminal.map((line, index) => (
              <span key={line} style={{ "--line-index": index } as CSSProperties}>
                {line}
              </span>
            ))}
          </pre>
        </section>
      </section>

      <div className="archive-scroll-cue" aria-hidden="true">
        <span>SCROLL TO EXPLORE</span>
        <i />
        <b>SHIFT + WHEEL / ← → WORLD</b>
      </div>

      <section
        className="archive-deep-dive"
        aria-labelledby="archive-deep-title"
      >
        <div className="archive-deep-orbits" aria-hidden="true">
          <i />
          <i />
          <i />
          <span />
        </div>

        <header className="archive-deep-header">
          <p>
            <span>{activeWorld.archiveCode}</span>
            DEEP INDEX / {String(activeIndex + 1).padStart(2, "0")}
          </p>
          <h2 id="archive-deep-title">
            {activeWorld.english}
            <span>{activeWorld.name}</span>
          </h2>
          <div>
            <small>SECTOR</small>
            <strong>{activeWorld.coordinate}</strong>
            <small>STATUS</small>
            <strong>{activeWorld.status}</strong>
          </div>
        </header>

        <div className="archive-deep-grid">
          <article className="deep-manifest">
            <p>WORLD MANIFEST / N-1124</p>
            <h3>{activeWorld.summary}</h3>
            <p>{activeWorld.detail}</p>
            <dl>
              <div>
                <dt>RECORDS</dt>
                <dd>{String(activeWorld.records.length).padStart(2, "0")}</dd>
              </div>
              <div>
                <dt>PROJECTS</dt>
                <dd>{String(activeWorld.projects.length).padStart(2, "0")}</dd>
              </div>
              <div>
                <dt>NOTES</dt>
                <dd>{String(activeWorld.notes.length).padStart(2, "0")}</dd>
              </div>
            </dl>
          </article>

          <section className="deep-data-panel deep-records">
            <header>
              <span>01</span>
              <h3>RECORD SIGNALS</h3>
              <small>READ / ONLY</small>
            </header>
            <ol>
              {activeWorld.records.map((record, index) => (
                <li key={record}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{record}</strong>
                  <i aria-hidden="true" />
                </li>
              ))}
            </ol>
          </section>

          <section className="deep-data-panel deep-projects">
            <header>
              <span>02</span>
              <h3>PROJECT ARRAY</h3>
              <small>BUILD / SHIP</small>
            </header>
            <ul>
              {activeWorld.projects.map((project) => (
                <li key={project}>
                  <i aria-hidden="true" />
                  <span>{project}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="deep-data-panel deep-notes">
            <header>
              <span>03</span>
              <h3>NOTE FRAGMENTS</h3>
              <small>MEMORY / LOG</small>
            </header>
            <ul>
              {activeWorld.notes.map((note) => (
                <li key={note}>
                  <span>{note}</span>
                  <i aria-hidden="true">↗</i>
                </li>
              ))}
            </ul>
          </section>

          <nav className="deep-link-array" aria-label={`${activeWorld.name} 外部链接`}>
            <p><span>04</span> LINK ARRAY</p>
            <div>
              {activeWorld.links.map((item) => (
                <DirectoryLink key={item.label} item={item} />
              ))}
            </div>
          </nav>
        </div>

        <nav className="archive-deep-worlds" aria-label="切换档案世界">
          {WORLDS.map((world, index) => (
            <button
              key={world.id}
              type="button"
              className={index === activeIndex ? "is-active" : ""}
              aria-pressed={index === activeIndex}
              onClick={() => selectWorld(index)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{world.english}</strong>
              <small>{world.name}</small>
            </button>
          ))}
        </nav>

        <aside className="archive-system-notice" aria-live="polite">
          <span className="system-notice-beacon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p>
            <small>SYS_MSG // INTERMITTENT</small>
            <strong>{activeWorld.name} 索引已同步</strong>
            <span>{activeWorld.records.length} 条信号等待读取</span>
          </p>
          <span className="system-notice-bars" aria-hidden="true">
            <i /><i /><i /><i /><i /><i />
          </span>
        </aside>
      </section>

      <nav className="archive-progress" aria-label="档案世界进度">
        <span className="progress-caption">SCROLL</span>
        <ol>
          {WORLDS.map((world, index) => (
            <li key={world.id}>
              <button
                type="button"
                className={index === activeIndex ? "is-active" : ""}
                aria-current={index === activeIndex ? "step" : undefined}
                aria-label={`查看 ${world.english} ${world.name}`}
                onClick={() => selectWorld(index)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <i aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
        <span className="progress-count">
          {String(activeIndex + 1).padStart(2, "0")} / {String(WORLDS.length).padStart(2, "0")}
        </span>
      </nav>

      <footer className="archive-statusbar">
        <span>ARCHIVE NODE <i aria-hidden="true" /> ONLINE</span>
        <span>{`${activeWorld.archiveCode} // ${activeWorld.name}`}</span>
        <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">GITHUB ↗</a>
      </footer>

      <DatabaseDirectory
        open={menuOpen}
        selectedIndex={directoryIndex}
        onSelect={setDirectoryIndex}
        onEnter={(index) => {
          selectWorld(index);
          setDirectoryIndex(index);
          closeMenu();
        }}
        onClose={closeMenu}
        dialogRef={dialogRef}
        closeButtonRef={closeButtonRef}
      />
    </main>
  );
}
