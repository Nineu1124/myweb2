"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { useAccessTransition } from "./AccessTransitionContext";
import NineuEmblem from "./NineuEmblem";
import { WorldConsole } from "./WorldConsole";
import type { WorldId } from "./worlds";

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
    let width = 1;
    let height = 1;
    let dpr = 1;

    const makeStars = () => {
      const random = seededRandom(1124);
      const count = Math.min(window.innerWidth < 768 ? 68 : 170, Math.max(58, Math.floor((width * height) / 9500)));
      stars = Array.from({ length: count }, () => ({
        x: random() * width,
        y: random() * height,
        radius: random() * 1.35 + 0.25,
        alpha: random() * 0.62 + 0.12,
        phase: random() * Math.PI * 2,
        speed: random() * 0.0008 + 0.0002,
        tint: Math.floor(random() * 3),
        depth: random(),
        angle: (random() * 0.34 - 0.17) - Math.PI * 0.1,
      }));
    };

    const draw = (time = 0) => {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        const shimmer = reducedMotion ? 1 : 0.7 + Math.sin(time * star.speed + star.phase) * 0.3;
        const travel = reducedMotion ? 0 : (time * star.speed * (12 + star.depth * 32)) % 170;
        const travelX = Math.cos(star.angle) * travel;
        const travelY = Math.sin(star.angle) * travel;
        const x = Math.round(((star.x + travelX + width) % width) / 2) * 2;
        const y = Math.round(((star.y + travelY + height) % height) / 2) * 2;
        const pixelWidth = Math.max(1, Math.round(star.radius + star.depth * 0.7));
        const pixelHeight = Math.max(1, Math.round(star.radius));
        context.globalAlpha = star.alpha * shimmer;
        context.fillStyle = star.tint === 0 ? "#ffffff" : star.tint === 1 ? "#7defff" : "#a99cff";
        context.fillRect(x, y, pixelWidth, pixelHeight);
        if (!reducedMotion && star.depth > 0.72) {
          context.globalAlpha = star.alpha * 0.24;
          const trailLength = Math.round((9 + star.depth * 18) / 3);
          for (let step = 1; step <= trailLength; step += 1) {
            const trailX = Math.round((x - Math.cos(star.angle) * step * 3) / 2) * 2;
            const trailY = Math.round((y - Math.sin(star.angle) * step * 3) / 2) * 2;
            context.fillRect(trailX, trailY, Math.max(1, pixelWidth - 1), 1);
          }
        }
      }
      context.globalAlpha = 0.24;
      context.fillStyle = "#7ac7ff";
      for (let index = 0; index < 9; index += 1) {
        const offset = Math.round((((time * 0.018 + index * 241) % (width + 260)) - 130) / 4) * 4;
        const y = Math.round((height * (0.21 + index * 0.061)) / 4) * 4;
        for (let step = 0; step < 22; step += 1) {
          context.fillRect(offset + step * 4, y - Math.round(step * 1.55), 4, 2);
        }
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

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);
    resize();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="star-canvas" aria-hidden="true" />;
}

function useLocalClock() {
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Asia/Hong_Kong",
    });
    const update = () => setClock(formatter.format(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return clock;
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
              aria-controls="planet-briefing"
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
  clock,
  consoleOpen,
  onConsoleOpen,
  triggerRef,
}: {
  clock: string;
  consoleOpen: boolean;
  onConsoleOpen: () => void;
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
            <p><b>地平世界:</b> 2026/07/26</p>
          </div>
        </div>
        <div className="hud-left-footer">
          <div className="hud-controls" aria-label="快速导航">
            {MISSIONS.slice(0, 3).map((mission) => (
              <Link key={mission.id} href={mission.href} aria-label={`前往 ${mission.title}`}>
                <span aria-hidden="true">{mission.index.slice(-1)}</span>
              </Link>
            ))}
          </div>
          <time className="hud-clock" dateTime={clock}>{clock}</time>
        </div>
      </div>

      <button
        ref={triggerRef}
        type="button"
        className="hud-console"
        aria-expanded={consoleOpen}
        aria-controls="world-console-dialog"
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
            <p><strong>Need Help?</strong><small>················</small><Link href="/contact/">Check Instruction</Link></p>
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
  const router = useRouter();
  const clock = useLocalClock();
  const { beginAccess, busy: accessing, phase: accessPhase } = useAccessTransition();
  const cameraRef = useRef<HTMLDivElement>(null);
  const consoleTriggerRef = useRef<HTMLButtonElement>(null);
  const parallaxFrameRef = useRef(0);
  const departureTimerRef = useRef<number | null>(null);
  const positionRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, pointerId: -1, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const [dragging, setDragging] = useState(false);
  const [bootVisible, setBootVisible] = useState(true);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [activeWorld, setActiveWorld] = useState<WorldId>("soup");
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [departingMission, setDepartingMission] = useState<Mission | null>(null);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const alreadyVisited = window.sessionStorage.getItem("nineu-boot-seen") === "yes";
    const skipAnimation = motionQuery.matches || alreadyVisited;
    const timer = window.setTimeout(() => {
      setBootVisible(false);
      if (!skipAnimation) window.sessionStorage.setItem("nineu-boot-seen", "yes");
    }, skipAnimation ? 0 : 820);
    return () => window.clearTimeout(timer);
  }, []);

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
      if (departureTimerRef.current !== null) {
        window.clearTimeout(departureTimerRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!selectedMission) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedMission(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedMission]);

  const setCameraPosition = (x: number, y: number) => {
    const clampedX = Math.max(-58, Math.min(58, x));
    const clampedY = Math.max(-38, Math.min(38, y));
    positionRef.current = { x: clampedX, y: clampedY };
    cameraRef.current?.style.setProperty("--scene-x", `${clampedX}px`);
    cameraRef.current?.style.setProperty("--scene-y", `${clampedY}px`);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a, button")) return;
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

  const skipBoot = () => {
    setBootVisible(false);
    window.sessionStorage.setItem("nineu-boot-seen", "yes");
  };

  const openConsole = useCallback(() => {
    setBootVisible(false);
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
    setBootVisible(false);
    setSelectedMission((current) => current?.id === mission.id ? null : mission);
  }, []);

  const exploreMission = useCallback(() => {
    if (!selectedMission || departingMission) return;
    const mission = selectedMission;
    setDepartingMission(mission);
    departureTimerRef.current = window.setTimeout(() => {
      router.push(mission.href);
      departureTimerRef.current = null;
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 80 : 860);
  }, [departingMission, router, selectedMission]);

  return (
    <main
      id="main-content"
      className={`space-home${dragging ? " is-dragging" : ""}${selectedMission ? " has-planet-briefing" : ""}${departingMission ? " is-planet-departing" : ""}`}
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
          <div className="flight-heading" aria-hidden="true">
            <small>航向 // 112.4°</small>
            <span>{Array.from({ length: 13 }, (_, index) => <i key={index} />)}</span>
            <strong>DEEP FIELD / N-1124</strong>
          </div>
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
          <span>LOCAL TIME {clock}</span>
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
          clock={clock}
          consoleOpen={consoleOpen}
          onConsoleOpen={openConsole}
          triggerRef={consoleTriggerRef}
        />

      <div className="mobile-dock" aria-label="移动端状态栏">
        <span><i aria-hidden="true" /> ONLINE</span>
        <time dateTime={clock}>{clock}</time>
        <button
          type="button"
          className="mobile-console-trigger"
          onClick={openConsole}
          aria-expanded={consoleOpen}
          aria-controls="world-console-dialog"
        >
          CONSOLE
        </button>
        <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">GITHUB ↗</a>
      </div>

        <footer className="micro-footer">
          <p>DRAG TO SHIFT VIEW</p>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">ICP 备案信息 ↗</a>
          <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">GITHUB ↗</a>
        </footer>

        <div className={`boot-overlay${bootVisible ? "" : " is-hidden"}`} aria-hidden={!bootVisible}>
          <div className="boot-grid" aria-hidden="true" />
          <div className="boot-core" aria-hidden="true"><span /><span /><span /></div>
          <p>NINEU IDEA ENGINE // CALIBRATING</p>
          <small>LINKING ORBITAL NODES</small>
          <button type="button" onClick={skipBoot} tabIndex={bootVisible ? 0 : -1}>跳过启动动画</button>
        </div>
      </div>

      <WorldConsole
        open={consoleOpen}
        activeId={activeWorld}
        onSelect={setActiveWorld}
        onClose={closeConsole}
        onAccess={startAccess}
      />

      <div
        className="planet-departure"
        data-active={departingMission ? "true" : "false"}
        style={
          {
            "--departure-accent": departingMission?.accent ?? "#73ecff",
            "--departure-image": departingMission ? `url("${departingMission.image}")` : "none",
          } as CSSProperties
        }
        aria-hidden="true"
      >
        <div className="departure-pixels" />
        <div className="departure-core">
          <span />
          <i />
          <b>{departingMission?.title ?? "ROUTING"}</b>
          <small>VECTOR COMMITTED // ENTERING ORBIT</small>
        </div>
      </div>
    </main>
  );
}
