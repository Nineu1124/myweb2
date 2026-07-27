"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  observerFromTimeZone,
  skyState,
  starVisibility,
} from "../_lib/sky";
import { useAccessTransition, type TransitOrigin } from "./AccessTransitionContext";
import InstructionOverlay from "./InstructionOverlay";
import MouseHalo from "./MouseHalo";
import NineuEmblem from "./NineuEmblem";
import ShipLog from "./ShipLog";
import SkyReadout from "./SkyReadout";
import { WorldConsole } from "./WorldConsole";
import type { WorldId } from "./worlds";
import { markEggFound } from "../_lib/ship-log";

const MISSIONS = [
  {
    id: "about",
    index: "N-01",
    title: "ABOUT",
    description: "个人介绍、履历与技术栈",
    detail: "从经历、能力到现在正在探索的方向。",
    href: "/about/",
    image: "/planet-about-pixel.webp",
    accent: "#73ecff",
    x: 15.8,
    y: 52.2,
    size: 108,
    side: "right",
  },
  {
    id: "projects",
    index: "N-02",
    title: "PROJECTS",
    description: "项目作品、截图、演示与源码",
    detail: "把模糊的想法推进成可用、可见的作品。",
    href: "/projects/",
    image: "/planet-projects-pixel.webp",
    accent: "#9f86ff",
    x: 86.1,
    y: 21.8,
    size: 132,
    side: "left",
  },
  {
    id: "notes",
    index: "N-03",
    title: "NOTES",
    description: "博客、技术笔记与随笔",
    detail: "记录实践过程，也保存那些还没完成的念头。",
    href: "/notes/",
    image: "/planet-notes-pixel.webp",
    accent: "#ffc766",
    x: 78.7,
    y: 48.3,
    size: 154,
    side: "left",
  },
  {
    id: "contact",
    index: "N-04",
    title: "CONTACT",
    description: "邮箱、社交账号与联系方式",
    detail: "如果你也在把想法变成现实，欢迎建立连接。",
    href: "/contact/",
    image: "/planet-contact-pixel.webp",
    accent: "#63efcf",
    x: 48,
    y: 57,
    size: 82,
    side: "right",
  },
] as const;

type Mission = (typeof MISSIONS)[number];

type Star = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
  tint: number;
  depth: number;
  angle: number;
  /** Stable 0..1 draw priority, so daylight thins the field without reshuffling it. */
  rank: number;
};

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function StarCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let frame = 0;
    let visible = !document.hidden;
    let stars: Star[] = [];
    let comets: Array<{ x: number; y: number; angle: number; speed: number; born: number }> = [];
    let nextCometAt = 2600;
    let stormUntil = 0;
    let width = 1;
    let height = 1;
    let dpr = 1;

    // Real-sky state. Refreshed once a minute, never inside the frame loop:
    // the celestial sphere turns 0.25° per minute, which is a quarter pixel
    // here, so per-frame trigonometry would buy nothing.
    let skyAngle = 0;
    let skyBrightness = 1;
    // Side of the square star field. It has to be the viewport DIAGONAL, not
    // the viewport, or turning the field drags empty corners into view.
    let field = 1;
    // The stars actually drawn: those the turned viewport can reach, after the
    // daylight thinning. Rebuilt with the sky once a minute, so the frame loop
    // keeps iterating roughly the count it always did.
    let active: Star[] = [];
    const skyObserver = observerFromTimeZone();
    // Northern observers see the sky turn anticlockwise about the pole,
    // southern observers clockwise. Canvas y points down, so anticlockwise on
    // screen is a negative angle.
    const spin = skyObserver.lat < 0 ? 1 : -1;

    const makeStars = () => {
      const random = seededRandom(1124);
      field = Math.ceil(Math.hypot(width, height));
      const onScreen = Math.min(
        window.innerWidth < 768 ? 68 : 170,
        Math.max(58, Math.floor((width * height) / 9500)),
      );
      // Fill the whole field at the density we want to SEE, so the visible
      // count stays what it always was however the sky happens to be turned.
      const count = Math.round((onScreen * field * field) / (width * height));
      stars = Array.from({ length: count }, () => ({
        x: random() * field,
        y: random() * field,
        radius: random() * 1.35 + 0.25,
        alpha: random() * 0.62 + 0.12,
        phase: random() * Math.PI * 2,
        speed: random() * 0.0008 + 0.0002,
        tint: Math.floor(random() * 3),
        depth: random(),
        angle: (random() * 0.34 - 0.17) - Math.PI * 0.1,
        rank: random(),
      }));
    };

    // Keep only the stars this rotation can bring on screen, and only as many
    // as this much daylight allows. Both tests are plain comparisons — the
    // trigonometry runs four times here, not once per star per frame.
    const cullField = () => {
      const c = Math.cos(skyAngle);
      const s = Math.sin(skyAngle);
      const half = field / 2;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      // Inverse-rotate the viewport corners into field space.
      for (const [px, py] of [[0, 0], [width, 0], [0, height], [width, height]] as const) {
        const dx = px - width / 2;
        const dy = py - height / 2;
        const fx = dx * c + dy * s + half;
        const fy = dy * c - dx * s + half;
        if (fx < minX) minX = fx;
        if (fx > maxX) maxX = fx;
        if (fy < minY) minY = fy;
        if (fy > maxY) maxY = fy;
      }
      // Stars drift up to 170px from their base position before wrapping.
      minX -= 200;
      minY -= 200;
      const spanX = Math.min(field, maxX + 200 - minX);
      const spanY = Math.min(field, maxY + 200 - minY);
      // Daylight cuts the count as well as the alpha, so noon is genuinely
      // emptier rather than a dimmer copy of the same field.
      const keep = 0.24 + 0.76 * skyBrightness;
      active = stars.filter((star) => {
        if (star.rank > keep) return false;
        // Wrap-aware: the field tiles, so the box can straddle the seam.
        if ((((star.x - minX) % field) + field) % field > spanX) return false;
        return (((star.y - minY) % field) + field) % field <= spanY;
      });
    };

    const refreshSky = () => {
      const state = skyState(new Date(), skyObserver);
      skyAngle = spin * state.siderealAngle * (Math.PI / 180);
      skyBrightness = starVisibility(state.sunAltitude);
      cullField();
      if (reducedMotion || !visible) draw();
    };
    const skyTimer = window.setInterval(refreshSky, 60_000);

    const draw = (time = 0) => {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      // The field is turned to the visitor's real local sidereal angle and
      // dimmed by their real sun altitude, so this is the sky actually over
      // them right now. One rotate for the whole field — never per star.
      const skyAlpha = skyBrightness;
      context.save();
      context.translate(width / 2, height / 2);
      context.rotate(skyAngle);
      context.translate(-field / 2, -field / 2);

      for (const star of active) {
        const shimmer = reducedMotion ? 1 : 0.7 + Math.sin(time * star.speed + star.phase) * 0.3;
        const travel = reducedMotion ? 0 : (time * star.speed * (12 + star.depth * 32)) % 170;
        const travelX = Math.cos(star.angle) * travel;
        const travelY = Math.sin(star.angle) * travel;
        const x = Math.round(((((star.x + travelX) % field) + field) % field) / 2) * 2;
        const y = Math.round(((((star.y + travelY) % field) + field) % field) / 2) * 2;
        const pixelWidth = Math.max(1, Math.round(star.radius + star.depth * 0.7));
        const pixelHeight = Math.max(1, Math.round(star.radius));
        context.globalAlpha = star.alpha * shimmer * skyAlpha;
        context.fillStyle = star.tint === 0 ? "#ffffff" : star.tint === 1 ? "#7defff" : "#a99cff";
        context.fillRect(x, y, pixelWidth, pixelHeight);
        if (!reducedMotion && star.depth > 0.8) {
          context.globalAlpha = star.alpha * 0.24 * skyAlpha;
          const trailLength = Math.round((9 + star.depth * 18) / 3);
          for (let step = 1; step <= trailLength; step += 1) {
            const trailX = Math.round((x - Math.cos(star.angle) * step * 3) / 2) * 2;
            const trailY = Math.round((y - Math.sin(star.angle) * step * 3) / 2) * 2;
            context.fillRect(trailX, trailY, Math.max(1, pixelWidth - 1), 1);
          }
        }
      }

      // Back to screen space. Streaks and comets belong to the ship, not to
      // the sky, so they must not turn with the star field.
      context.restore();

      context.globalAlpha = 0.24 * skyAlpha;
      context.fillStyle = "#7ac7ff";
      for (let index = 0; index < 9; index += 1) {
        const offset = Math.round((((time * 0.018 + index * 241) % (width + 260)) - 130) / 4) * 4;
        const y = Math.round((height * (0.21 + index * 0.061)) / 4) * 4;
        for (let step = 0; step < 22; step += 1) {
          context.fillRect(offset + step * 4, y - Math.round(step * 1.55), 4, 2);
        }
      }

      if (!reducedMotion) {
        const storm = time < stormUntil;
        if (time >= nextCometAt) {
          nextCometAt = time + (storm ? 130 + Math.random() * 170 : 7000 + Math.random() * 9000);
          // Three entry vectors, including one heading left, so comets are not
          // always raining across the same corner of the sky.
          const vector = Math.floor(Math.random() * 3);
          const rightward = vector !== 2;
          comets.push({
            x: vector === 0 ? -30 : vector === 1 ? width * (0.2 + Math.random() * 0.6) : width + 30,
            y: vector === 1 ? -30 : height * (0.06 + Math.random() * 0.44),
            angle: rightward
              ? Math.PI * (0.12 + Math.random() * 0.14)
              : Math.PI * (0.74 + Math.random() * 0.14),
            speed: 0.34 + Math.random() * 0.3,
            born: time,
          });
        }
        comets = comets.filter((comet) => {
          const age = time - comet.born;
          const cometX = comet.x + Math.cos(comet.angle) * comet.speed * age;
          const cometY = comet.y + Math.sin(comet.angle) * comet.speed * age;
          if (cometX > width + 80 || cometX < -80 || cometY > height + 80) return false;
          const headX = Math.round(cometX / 2) * 2;
          const headY = Math.round(cometY / 2) * 2;
          context.globalAlpha = 0.95;
          context.fillStyle = "#eafcff";
          context.fillRect(headX, headY, 3, 2);
          for (let step = 1; step <= 14; step += 1) {
            context.globalAlpha = 0.62 * (1 - step / 15);
            context.fillStyle = step < 5 ? "#8deeff" : "#5a7cff";
            context.fillRect(
              Math.round((cometX - Math.cos(comet.angle) * step * 5) / 2) * 2,
              Math.round((cometY - Math.sin(comet.angle) * step * 5) / 2) * 2,
              2,
              1,
            );
          }
          return true;
        });
      }
      context.globalAlpha = 1;
    };

    const animate = (time: number) => {
      draw(time);
      if (visible && !reducedMotion) frame = window.requestAnimationFrame(animate);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      makeStars();
      // The freshly built field must be re-culled immediately: `draw` iterates
      // `active`, and leaving it pointing at the old (initially empty) list
      // would render a blank sky until the minute timer next fires.
      cullField();
      window.cancelAnimationFrame(frame);
      draw();
      if (visible && !reducedMotion) frame = window.requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      visible = !document.hidden;
      window.cancelAnimationFrame(frame);
      if (visible && !reducedMotion) frame = window.requestAnimationFrame(animate);
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      window.cancelAnimationFrame(frame);
      draw();
      if (!reducedMotion && visible) frame = window.requestAnimationFrame(animate);
    };

    const onCometStorm = () => {
      if (reducedMotion) return;
      stormUntil = performance.now() + 6500;
      nextCometAt = Math.min(nextCometAt, performance.now());
    };

    // The transition overlay is opaque: without this the star field keeps
    // painting 600+ rects per frame behind it for the whole jump.
    const transitObserver = new MutationObserver(() => {
      const covered = Boolean(document.documentElement.dataset.accessTransition);
      if (covered) {
        visible = false;
        window.cancelAnimationFrame(frame);
      } else if (!visible && !document.hidden) {
        visible = true;
        if (!reducedMotion) frame = window.requestAnimationFrame(animate);
        else draw();
      }
    });
    transitObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-access-transition"],
    });

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);
    window.addEventListener("nineu:comet-storm", onCometStorm);
    refreshSky();
    resize();

    return () => {
      observer.disconnect();
      transitObserver.disconnect();
      window.clearInterval(skyTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("nineu:comet-storm", onCometStorm);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="star-canvas" aria-hidden="true" />;
}

function useLocalClock() {
  const [clock, setClock] = useState({ time: "--:--:--", date: "----/--/--" });

  useEffect(() => {
    const timeFormatter = new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Asia/Hong_Kong",
    });
    const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "Asia/Hong_Kong",
    });
    const update = () => {
      const now = new Date();
      setClock({ time: timeFormatter.format(now), date: dateFormatter.format(now) });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return clock;
}

// zpix has proportional digits (its "1" is far narrower than its "0"), so a
// plain ticking string visibly reflows every second. Laying each glyph into an
// equal-width cell keeps the readout rock-steady; aria-label carries the
// value so screen readers still hear one string, not eight characters.
function SteadyDigits({ value, className }: { value: string; className?: string }) {
  return (
    <span className={`steady-digits${className ? ` ${className}` : ""}`} aria-hidden="true">
      {/* Only the glyphs genuinely narrower than a digit get the narrow cell.
          Measured in zpix as a ratio of 1ch: ":" 0.714, "." 0.571 — but "/" and
          "-" are 1.000, exactly a digit's advance. Feeding those two through the
          0.62ch cell squeezed them to 62% of the room they need, and the date
          readout's "/" collided with the digits on both sides. */}
      {value.split("").map((glyph, index) => (
        <i key={index} data-sep={/[:.]/.test(glyph) ? "true" : undefined}>
          {glyph}
        </i>
      ))}
    </span>
  );
}

// The one-second interval lives inside these leaf components so the tick
// re-renders only the timestamp text, not the whole portfolio tree.
function LocalClock({ className }: { className?: string }) {
  const { time } = useLocalClock();
  return (
    <time className={className} dateTime={time} aria-label={time}>
      <SteadyDigits value={time} />
    </time>
  );
}

function EarthDate() {
  const { date } = useLocalClock();
  return (
    <time dateTime={date.replaceAll("/", "-")} aria-label={date}>
      <SteadyDigits value={date} />
    </time>
  );
}

function MissionNavigation({
  mobile = false,
  selectedId,
  onPreview,
}: {
  mobile?: boolean;
  selectedId: Mission["id"] | null;
  onPreview: (mission: Mission) => void;
}) {
  return (
    <nav
      id={mobile ? "mobile-navigation" : "planet-navigation"}
      className={mobile ? "mobile-mission-grid" : "planet-navigation"}
      aria-label={mobile ? "移动端内容导航" : "内容星图"}
    >
      <ul>
        {MISSIONS.map((mission) => (
          <li
            key={mission.id}
            className={`mission-node node-${mission.id} card-${mission.side}${selectedId === mission.id ? " is-selected" : ""}`}
            style={
              {
                "--hotspot-x": `${mission.x}%`,
                "--hotspot-y": `${mission.y}%`,
                "--hotspot-size": `${mission.size}px`,
                "--mission-accent": mission.accent,
                "--mission-image": `url("${mission.image}")`,
              } as CSSProperties
            }
          >
            <Link
              href={mission.href}
              aria-label={`${mission.title}：${mission.description}`}
              aria-expanded={selectedId === mission.id}
              onClick={(event) => {
                event.preventDefault();
                onPreview(mission);
              }}
            >
              <span className="mission-art" aria-hidden="true">
                {/* Static images avoid the Vinext image-optimization endpoint. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mission.image}
                  alt=""
                  width="512"
                  height="512"
                  loading="eager"
                  decoding="async"
                />
                <span className={`mission-pixel-glyph pixel-${mission.id}`}>
                  <b /><b /><b /><b />
                </span>
                <small className="mission-pixel-code">{mission.index}</small>
                <i />
              </span>

              <span className="mission-locator" aria-hidden="true">
                <i className="locator-corner locator-nw" />
                <i className="locator-corner locator-ne" />
                <i className="locator-corner locator-sw" />
                <i className="locator-corner locator-se" />
                <span className="locator-ring" />
                <span className="locator-cross" />
              </span>

              <span className="mission-label">
                <small>{mission.index}</small>
                <strong>{mission.title}</strong>
              </span>

              <span className="mission-intel">
                <span className="intel-head">
                  <small>{`${mission.index} // TARGET LOCKED`}</small>
                  <strong>{mission.title}</strong>
                </span>
                <span className="intel-grid" aria-hidden="true" />
                <span className="intel-copy">
                  <b>{mission.description}</b>
                  <span>{mission.detail}</span>
                </span>
                <span className="intel-action">EXPLORE <i>→</i></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PlanetBriefing({
  mission,
  onClose,
  onExplore,
}: {
  mission: Mission;
  onClose: () => void;
  onExplore: () => void;
}) {
  return (
    <aside
      id="planet-briefing"
      className={`planet-briefing briefing-${mission.side} briefing-${mission.id}`}
      style={
        {
          "--brief-x": `${mission.x}%`,
          "--brief-y": `${mission.y}%`,
          "--brief-size": `${mission.size}px`,
          "--brief-accent": mission.accent,
          "--brief-image": `url("${mission.image}")`,
        } as CSSProperties
      }
      aria-live="polite"
      aria-label={`${mission.title} 星球简报`}
    >
      <span
        className="briefing-compass"
        style={
          {
            "--compass-angle": `${Math.round(
              (Math.atan2(mission.y - 50, mission.x - 50) * 180) / Math.PI + 90,
            )}deg`,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 100">
          <circle className="compass-ring ring-a" cx="50" cy="50" r="46" />
          <circle className="compass-ring ring-b" cx="50" cy="50" r="33" />
          <g className="compass-cross">
            <line x1="50" y1="10" x2="50" y2="24" />
            <line x1="50" y1="76" x2="50" y2="90" />
            <line x1="10" y1="50" x2="24" y2="50" />
            <line x1="76" y1="50" x2="90" y2="50" />
          </g>
          <polygon className="compass-needle" points="50,16 54,50 50,60 46,50" />
          <circle className="compass-core" cx="50" cy="50" r="3.4" />
        </svg>
      </span>
      <span className="briefing-probe" aria-hidden="true"><i /><b /></span>
      <div className="briefing-shell">
        <div className="briefing-scan" aria-hidden="true" />
        <header>
          <span>{`${mission.index} // SIGNAL ACQUIRED`}</span>
          <button type="button" onClick={onClose} aria-label="关闭星球简报">×</button>
        </header>
        <div className="briefing-title">
          <span className="briefing-thumbnail" aria-hidden="true" />
          <div>
            <small>ORBITAL RECORD</small>
            <strong>{mission.title}</strong>
          </div>
        </div>
        <p>{mission.description}</p>
        <small className="briefing-detail">{mission.detail}</small>
        <div className="briefing-metrics" aria-hidden="true">
          <span><i /> SIGNAL <b>98%</b></span>
          <span><i /> RANGE <b>LOCKED</b></span>
        </div>
        <button type="button" className="briefing-explore" onClick={onExplore}>
          <span>EXPLORE</span><i aria-hidden="true">→</i>
        </button>
      </div>
    </aside>
  );
}

function CockpitHud({
  consoleOpen,
  onConsoleOpen,
  onInstructionsOpen,
  triggerRef,
}: {
  consoleOpen: boolean;
  onConsoleOpen: () => void;
  onInstructionsOpen: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <section className="cockpit-hud" aria-label="导航控制台">
      <div className="hud-spine" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="hud-left">
        <div className="telemetry-deck">
          <NineuEmblem className="hud-emblem" variant="telemetry" />
          <div className="system-bars" aria-label="系统状态">
            <span><b>IDEA</b><i style={{ "--level": "96%" } as CSSProperties}><em /></i><small>96</small></span>
            <span><b>BUILD</b><i style={{ "--level": "82%" } as CSSProperties}><em /></i><small>82</small></span>
            <span><b>SHIP</b><i style={{ "--level": "64%" } as CSSProperties}><em /></i><small>64</small></span>
            <span><b>LINK</b><i style={{ "--level": "88%" } as CSSProperties}><em /></i><small>88</small></span>
          </div>
          <div className="earth-date">
            <span className="clock-icon" aria-hidden="true">◷</span>
            <p><b>地平世界:</b> <EarthDate /></p>
          </div>
        </div>
        <ShipLog />
        <div className="hud-left-footer">
          <div className="hud-controls" aria-label="快速导航">
            {MISSIONS.slice(0, 3).map((mission) => (
              <Link key={mission.id} href={mission.href} aria-label={`前往 ${mission.title}`}>
                <span aria-hidden="true">{mission.index.slice(-1)}</span>
              </Link>
            ))}
          </div>
          <LocalClock className="hud-clock" />
        </div>
      </div>

      <button
        ref={triggerRef}
        type="button"
        className="hud-console"
        aria-expanded={consoleOpen}
        aria-haspopup="dialog"
        aria-label="进入 nineu 世界控制台"
        onClick={onConsoleOpen}
      >
        <div className="console-grid" />
        <div className="console-ring ring-outer" />
        <div className="console-ring ring-middle" />
        <div className="console-ring ring-inner" />
        <span className="console-sweep" aria-hidden="true" />
        <span className="console-node node-a" />
        <span className="console-node node-b" />
        <span className="console-node node-c" />
        <span className="console-axis" />
        <span className="console-title">NINEU<br /><small>CONSOLE</small></span>
      </button>

      <div className="hud-right">
        <div className="hud-right-deck">
          <div className="external-links">
            <p>External Links <span aria-hidden="true">↳</span></p>
            <div>
              <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer" aria-label="访问 Nineu1124 的 GitHub（新窗口打开）">GH</a>
              <Link href="/notes/" aria-label="打开 Notes">NT</Link>
              <Link href="/projects/" aria-label="打开 Projects">PR</Link>
            </div>
          </div>
          <div className="help-panel">
            <span className="help-drone" aria-hidden="true">
              <i className="drone-shell" />
              <i className="drone-lens" />
              <i className="drone-signal signal-a" />
              <i className="drone-signal signal-b" />
              <i className="drone-mic" />
            </span>
            <p>
              <strong>Need Help?</strong>
              <small>················</small>
              <button
                type="button"
                className="help-instruction-trigger"
                aria-haspopup="dialog"
                aria-keyshortcuts="?"
                onClick={onInstructionsOpen}
              >
                Check Instruction
              </button>
            </p>
          </div>
        </div>
        <div className="hud-right-footer">
          <div className="hud-controls controls-right" aria-label="辅助导航">
            <Link href="/about/" aria-label="前往 About"><span aria-hidden="true">⌖</span></Link>
            <Link href="/contact/" aria-label="前往 Contact"><span aria-hidden="true">◇</span></Link>
            <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer" aria-label="打开 GitHub"><span aria-hidden="true">◎</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SpacePortfolio() {
  const { beginAccess, beginTransit, busy: accessing, phase: accessPhase } = useAccessTransition();
  const cameraRef = useRef<HTMLDivElement>(null);
  const consoleTriggerRef = useRef<HTMLButtonElement>(null);
  const parallaxFrameRef = useRef(0);
  const positionRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, pointerId: -1, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const [dragging, setDragging] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [eggCount, setEggCount] = useState(0);
  const [eggMessage, setEggMessage] = useState("");
  const eggBufferRef = useRef("");
  const eggTimerRef = useRef<number | null>(null);
  const [activeWorld, setActiveWorld] = useState<WorldId>("soup");
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);

  useEffect(() => {
    const resetOnCompact = () => {
      if (window.innerWidth <= 800) {
        positionRef.current = { x: 0, y: 0 };
        cameraRef.current?.style.setProperty("--scene-x", "0px");
        cameraRef.current?.style.setProperty("--scene-y", "0px");
      }
    };
    window.addEventListener("resize", resetOnCompact);
    return () => window.removeEventListener("resize", resetOnCompact);
  }, []);

  useEffect(
    () => () => {
      window.cancelAnimationFrame(parallaxFrameRef.current);
    },
    [],
  );

  useEffect(() => {
    // The instruction overlay owns Escape while it is open — one keypress
    // should close only the topmost layer.
    if (!selectedMission || instructionsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedMission(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedMission, instructionsOpen]);

  useEffect(() => {
    if (consoleOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "?" || event.metaKey || event.ctrlKey) return;
      if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) {
        return;
      }
      setInstructionsOpen((open) => !open);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [consoleOpen]);

  // Easter egg: typing the ship code 1124 calls down a comet storm.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key < "0" || event.key > "9" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.isComposing) return;
      if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) {
        return;
      }
      const next = (eggBufferRef.current + event.key).slice(-4);
      eggBufferRef.current = next;
      if (next !== "1124") return;
      eggBufferRef.current = "";
      // The ship's log keeps the find; the HUD line switches to W-00 from here on.
      markEggFound();
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion) window.dispatchEvent(new Event("nineu:comet-storm"));
      // Never announce a storm that the reduced-motion canvas will skip.
      setEggMessage(
        reducedMotion ? "未命名世界信号确认 // 坐标已记录" : "未命名世界信号侦测 // 彗星风暴抵达",
      );
      setEggCount((count) => count + 1);
      if (eggTimerRef.current !== null) window.clearTimeout(eggTimerRef.current);
      eggTimerRef.current = window.setTimeout(() => setEggCount(0), 5600);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (eggTimerRef.current !== null) window.clearTimeout(eggTimerRef.current);
    };
  }, []);

  const setCameraPosition = useCallback((x: number, y: number) => {
    const clampedX = Math.max(-58, Math.min(58, x));
    const clampedY = Math.max(-38, Math.min(38, y));
    positionRef.current = { x: clampedX, y: clampedY };
    cameraRef.current?.style.setProperty("--scene-x", `${clampedX}px`);
    cameraRef.current?.style.setProperty("--scene-y", `${clampedY}px`);
  }, []);

  // Idle attract mode: after 26s without input the camera slowly drifts on a
  // lissajous path, so an unattended homepage keeps feeling alive. Any
  // interaction hands control straight back to the visitor. Updates are
  // throttled to ~20fps (sub-pixel motion needs no more) and each drift stops
  // after two minutes before re-arming, so an unattended tab never keeps a
  // permanent rAF loop.
  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let idleTimer = 0;
    let frame = 0;
    let driftStart = 0;
    let lastUpdate = 0;
    let originX = 0;
    let originY = 0;

    const stopDrift = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      driftStart = 0;
      delete cameraRef.current?.dataset.drifting;
    };

    const armIdle = () => {
      stopDrift();
      window.clearTimeout(idleTimer);
      if (motionQuery.matches) return;
      idleTimer = window.setTimeout(() => {
        frame = window.requestAnimationFrame(drift);
      }, 26000);
    };

    const drift = (time: number) => {
      if (!driftStart) {
        driftStart = time;
        lastUpdate = 0;
        originX = positionRef.current.x;
        originY = positionRef.current.y;
        if (cameraRef.current) cameraRef.current.dataset.drifting = "true";
      }
      const elapsed = (time - driftStart) / 1000;
      if (elapsed > 120) {
        armIdle();
        return;
      }
      if (time - lastUpdate >= 50) {
        lastUpdate = time;
        const fade = Math.min(1, elapsed / 6);
        setCameraPosition(
          originX + Math.sin(elapsed * 0.21) * 30 * fade,
          originY + Math.sin(elapsed * 0.13 + 1.2) * 18 * fade,
        );
      }
      frame = window.requestAnimationFrame(drift);
    };

    const activityEvents = ["pointerdown", "pointermove", "keydown", "wheel"] as const;
    for (const name of activityEvents) window.addEventListener(name, armIdle, { passive: true });
    motionQuery.addEventListener("change", armIdle);
    armIdle();
    return () => {
      stopDrift();
      window.clearTimeout(idleTimer);
      for (const name of activityEvents) window.removeEventListener(name, armIdle);
      motionQuery.removeEventListener("change", armIdle);
    };
  }, [setCameraPosition]);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    // Dialog and briefing layers must not start a camera drag (pointer
    // capture would also swallow the overlay's backdrop click-to-close).
    if ((event.target as HTMLElement).closest("a, button, .instruction-overlay, .planet-briefing")) return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: positionRef.current.x,
      baseY: positionRef.current.y,
    };
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (drag.active && drag.pointerId === event.pointerId) {
      setCameraPosition(drag.baseX + event.clientX - drag.startX, drag.baseY + event.clientY - drag.startY);
      return;
    }
    if (consoleOpen || window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    const normalizedX = event.clientX / window.innerWidth - 0.5;
    const normalizedY = event.clientY / window.innerHeight - 0.5;
    window.cancelAnimationFrame(parallaxFrameRef.current);
    parallaxFrameRef.current = window.requestAnimationFrame(() => {
      cameraRef.current?.style.setProperty("--parallax-x", `${normalizedX * 22}px`);
      cameraRef.current?.style.setProperty("--parallax-y", `${normalizedY * 14}px`);
      cameraRef.current?.style.setProperty("--pointer-x", `${event.clientX}px`);
      cameraRef.current?.style.setProperty("--pointer-y", `${event.clientY}px`);
    });
  };

  const resetParallax = () => {
    if (dragRef.current.active) return;
    window.cancelAnimationFrame(parallaxFrameRef.current);
    parallaxFrameRef.current = window.requestAnimationFrame(() => {
      cameraRef.current?.style.setProperty("--parallax-x", "0px");
      cameraRef.current?.style.setProperty("--parallax-y", "0px");
    });
  };

  const endDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    drag.active = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };


  const openConsole = useCallback(() => {
    setSelectedMission(null);
    setConsoleOpen(true);
  }, []);

  const closeConsole = useCallback(() => {
    setConsoleOpen(false);
  }, []);

  const startAccess = useCallback(() => {
    if (accessing) return;
    beginAccess(activeWorld);
  }, [accessing, activeWorld, beginAccess]);

  const previewMission = useCallback((mission: Mission) => {
    setSelectedMission((current) => current?.id === mission.id ? null : mission);
  }, []);

  // The jump carries the planet the visitor actually clicked, so it launches
  // from its real position on the map rather than from nowhere. Whichever of
  // the desktop map / mobile grid is laid out supplies the rect.
  const exploreMission = useCallback(() => {
    if (!selectedMission || accessing) return;
    const sprites = document.querySelectorAll<HTMLElement>(
      `.mission-node.node-${selectedMission.id} .mission-art`,
    );
    let origin: TransitOrigin | undefined;
    for (const sprite of sprites) {
      const rect = sprite.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        origin = {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          sprite: selectedMission.image,
        };
        break;
      }
    }
    beginTransit({ href: selectedMission.href, label: selectedMission.title, origin });
  }, [accessing, beginTransit, selectedMission]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`space-home${dragging ? " is-dragging" : ""}${selectedMission ? " has-planet-briefing" : ""}`}
      data-phase={accessing ? `access-${accessPhase}` : consoleOpen ? "console" : "home"}
      data-world={activeWorld}
      data-mission={selectedMission?.id}
      aria-busy={accessing}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={resetParallax}
    >
      <div
        className="home-stage"
        aria-hidden={consoleOpen ? true : undefined}
        inert={consoleOpen ? true : undefined}
      >
        <a className="skip-link" href="#planet-navigation">跳到内容导航</a>

        <div ref={cameraRef} className="scene-camera">
          <picture className="cosmic-art">
            <source media="(max-width: 800px)" srcSet="/hero-nineu-pixel.webp" type="image/webp" />
            <img src="/hero-nineu-pixel.webp" width="1672" height="941" alt="" fetchPriority="high" draggable="false" />
          </picture>
          <StarCanvas />
          <div className="scene-vignette" aria-hidden="true" />
          <div className="scene-grid" aria-hidden="true" />
          <div className="cockpit-glass" aria-hidden="true" />
          <div className="environment-streaks" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => <i key={index} />)}
          </div>
          <SkyReadout />
          <div className="constellation constellation-a" aria-hidden="true"><i /><i /><i /></div>
          <div className="constellation constellation-b" aria-hidden="true"><i /><i /><i /></div>
          <MissionNavigation selectedId={selectedMission?.id ?? null} onPreview={previewMission} />
          {selectedMission ? (
            <PlanetBriefing
              mission={selectedMission}
              onClose={() => setSelectedMission(null)}
              onExplore={exploreMission}
            />
          ) : null}
        </div>

      <div className="scanlines" aria-hidden="true" />
      <div className="hud-corners" aria-hidden="true">
        <i className="corner top-left" />
        <i className="corner top-right" />
        <i className="corner bottom-left" />
        <i className="corner bottom-right" />
      </div>

      <header className="home-header">
        <div className="brand-lockup">
          <p className="eyebrow">NINEU PERSONAL RAY / N-1124</p>
          <h1>nineu<span aria-hidden="true">_</span></h1>
          <p className="tagline">想把想法变成现实</p>
        </div>
        <div className="signal-panel" aria-label="站点状态">
          <span className="signal-label">SIGNAL ONLINE <i aria-hidden="true" /></span>
          <span>LOCAL TIME <LocalClock /></span>
          <span>HK / UTC+8</span>
        </div>
      </header>

      <div className="edge-drag edge-left" aria-hidden="true"><span>DRAG</span><i>▶▶</i></div>
      <div className="edge-drag edge-right" aria-hidden="true"><span>DRAG</span><i>◀◀</i></div>

        <MissionNavigation
          mobile
          selectedId={selectedMission?.id ?? null}
          onPreview={previewMission}
        />
        <CockpitHud
          consoleOpen={consoleOpen}
          onConsoleOpen={openConsole}
          onInstructionsOpen={() => setInstructionsOpen(true)}
          triggerRef={consoleTriggerRef}
        />

      <div className="mobile-dock" aria-label="移动端状态栏">
        <span><i aria-hidden="true" /> ONLINE</span>
        <LocalClock />
        <button
          type="button"
          className="mobile-console-trigger"
          onClick={openConsole}
          aria-expanded={consoleOpen}
          aria-haspopup="dialog"
        >
          CONSOLE
        </button>
        <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">GITHUB ↗</a>
        <button
          type="button"
          className="mobile-instruction-trigger"
          aria-label="打开操作说明"
          aria-haspopup="dialog"
          aria-keyshortcuts="?"
          onClick={() => setInstructionsOpen(true)}
        >
          HELP
        </button>
        {/* Same readout, mobile rail — .cockpit-hud is display:none under
            800px. It lives inside the dock so the dock's grid reserves its
            row; positioned freely it landed on the mission grid above. */}
        <ShipLog variant="compact" />
      </div>

        <footer className="micro-footer">
          <p>DRAG TO SHIFT VIEW</p>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">ICP 备案信息 ↗</a>
          <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">GITHUB ↗</a>
        </footer>

      </div>

      <WorldConsole
        open={consoleOpen}
        activeId={activeWorld}
        onSelect={setActiveWorld}
        onClose={closeConsole}
        onAccess={startAccess}
      />

      <MouseHalo />
      {instructionsOpen && (
        <InstructionOverlay onClose={() => setInstructionsOpen(false)} />
      )}
      {/* Persistent live region so screen readers announce content changes. */}
      <div role="status">
        {eggCount > 0 && (
          <div className="egg-notice" key={eggCount}>
            <span className="egg-code" aria-hidden="true">W-00</span>
            <p>{eggMessage}</p>
          </div>
        )}
      </div>

    </main>
  );
}
