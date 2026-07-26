"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { AccessTransitionPhase, TransitOrigin } from "./AccessTransitionContext";
import { MIP_WIDTHS, arrivalFor } from "../_lib/arrival";

// How far along the approach each phase drives the star streaks.
const THRUST = { seal: 0.5, loading: 1, routing: 1, release: 0.18 } as const;

// Which mip level is resolved in each phase: the destination sharpens as the
// ship closes in, 24px → 96px → 384px.
const MIP_BY_PHASE: Record<string, number> = { seal: 0, loading: 1, routing: 2, release: 2 };

type Streak = { angle: number; radius: number; depth: number; tint: number };

function makeStreaks(count: number): Streak[] {
  // Deterministic: the approach should look identical every time.
  let seed = 1124;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return Array.from({ length: count }, () => ({
    angle: random() * Math.PI * 2,
    radius: 0.05 + random() * 0.7,
    depth: random(),
    tint: random(),
  }));
}

export default function ApproachTransition({
  phase,
  label,
  href,
  origin,
}: {
  phase: AccessTransitionPhase;
  label: string;
  href: string;
  origin?: TransitOrigin;
}) {
  const streakRef = useRef<HTMLCanvasElement>(null);
  const mipRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<AccessTransitionPhase>(phase);
  const thrustRef = useRef(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Tracked live, not just at mount: a visitor can flip the system setting
  // while the site is open.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const active = phase !== "idle";
  const arrival = arrivalFor(href);

  // --- Star streaks: the sky streaming past as the ship closes in ---------
  useEffect(() => {
    if (!active || reduced) return;
    const canvas = streakRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const lowPower = (navigator.hardwareConcurrency ?? 4) <= 4 || window.innerWidth < 760;
    const streaks = makeStreaks(lowPower ? 80 : 190);

    let width = 1;
    let height = 1;
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      // Capped well below the display dpr: clearing the full canvas each frame
      // costs far more than the strokes, and it scales with backing-store area.
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const delta = Math.min(64, now - last);
      last = now;
      const goal = THRUST[phaseRef.current as keyof typeof THRUST] ?? 0;
      thrustRef.current += (goal - thrustRef.current) * Math.min(1, delta * 0.0072);
      const k = thrustRef.current;

      context.clearRect(0, 0, width, height);

      const diagonal = Math.hypot(width, height);
      const originX = origin ? origin.x + origin.width / 2 : width / 2;
      const originY = origin ? origin.y + origin.height / 2 : height / 2;
      const push = k * k * 1.3;

      // Three stroked paths beat 190 individual draws by two orders of magnitude.
      const groups: [string, Streak[]][] = [
        ["#ffffff", []],
        ["#8deeff", []],
        ["#6f7dff", []],
      ];
      for (const streak of streaks) {
        groups[streak.tint < 0.55 ? 0 : streak.tint < 0.85 ? 1 : 2][1].push(streak);
      }

      for (const [color, group] of groups) {
        if (group.length === 0) continue;
        context.beginPath();
        for (const streak of group) {
          const travel = streak.radius + push * (0.32 + streak.depth);
          const tail = Math.max(1.5, k * (0.05 + streak.depth * 0.26) * diagonal);
          const cos = Math.cos(streak.angle);
          const sin = Math.sin(streak.angle);
          const headX = originX + cos * travel * diagonal;
          const headY = originY + sin * travel * diagonal;
          // Pixel-grid snapping keeps the streaks in the site's pixel idiom.
          context.moveTo(Math.round(headX / 2) * 2, Math.round(headY / 2) * 2);
          context.lineTo(
            Math.round((headX - cos * tail) / 2) * 2,
            Math.round((headY - sin * tail) / 2) * 2,
          );
        }
        context.strokeStyle = color;
        context.globalAlpha = 0.24 + k * 0.5;
        context.lineWidth = 1 + k * 1.2;
        context.stroke();
      }
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [active, reduced, origin]);

  // --- Mip ladder: the destination resolving level by level ---------------
  useEffect(() => {
    if (!active || !arrival) return;
    const canvas = mipRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let cancelled = false;
    const level = reduced ? MIP_WIDTHS.length - 1 : (MIP_BY_PHASE[phase] ?? 0);
    const targetWidth = MIP_WIDTHS[level];

    const image = new Image();
    image.decoding = "async";
    image.src = arrival.art;
    const paint = () => {
      if (cancelled || image.naturalWidth === 0) return;
      const ratio = image.naturalHeight / image.naturalWidth;
      canvas.width = targetWidth;
      canvas.height = Math.max(1, Math.round(targetWidth * ratio));
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    if (image.complete) paint();
    else image.addEventListener("load", paint, { once: true });

    return () => {
      cancelled = true;
    };
  }, [active, arrival, phase, reduced]);

  if (!active) return null;

  const originX = origin ? origin.x + origin.width / 2 : window.innerWidth / 2;
  const originY = origin ? origin.y + origin.height / 2 : window.innerHeight / 2;
  const startRadius = origin ? Math.max(origin.width, origin.height) / 2 : 60;
  // Distance to the farthest viewport corner FROM THE JUMP ORIGIN. Half the
  // viewport diagonal is only enough when the circle is centred, and this one
  // is deliberately not — it opens from the planet you clicked. Using the
  // centred figure left the far corner permanently unopened.
  const endRadius =
    Math.max(
      Math.hypot(originX, originY),
      Math.hypot(window.innerWidth - originX, originY),
      Math.hypot(originX, window.innerHeight - originY),
      Math.hypot(window.innerWidth - originX, window.innerHeight - originY),
    ) + 4;

  const vars: CSSProperties = {
    "--ox": `${originX}px`,
    "--oy": `${originY}px`,
    "--r-start": `${startRadius}px`,
    "--r-end": `${endRadius}px`,
  } as CSSProperties;

  if (origin?.sprite) {
    const side = Math.min(window.innerWidth, window.innerHeight) * 0.42;
    Object.assign(vars, {
      "--target-side": `${side}px`,
      "--target-dx": `${originX - window.innerWidth / 2}px`,
      "--target-dy": `${originY - window.innerHeight / 2}px`,
      "--target-scale": `${origin.width / side}`,
    });
  }

  return (
    <div className="approach" data-phase={phase} style={vars} aria-hidden="true">
      <div className="approach-void" />
      {!reduced && <canvas ref={streakRef} className="approach-streaks" />}

      {/* The porthole opens from the clicked element and the destination
          resolves inside it, so arrival is continuous with departure. */}
      {arrival && (
        <div className="approach-porthole">
          <canvas
            ref={mipRef}
            className="approach-mip"
            style={{ objectPosition: arrival.position } as CSSProperties}
          />
          <div className="approach-horizon" />
        </div>
      )}

      {origin?.sprite && !reduced && (
        <div className="approach-target">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={origin.sprite} alt="" width="512" height="512" decoding="async" />
          <i className="approach-lock lock-nw" />
          <i className="approach-lock lock-ne" />
          <i className="approach-lock lock-sw" />
          <i className="approach-lock lock-se" />
        </div>
      )}

      <div className="approach-readout">
        <p className="approach-stage">
          <span>APPROACH</span>
          <span>ENTRY</span>
          <span>LANDED</span>
        </p>
        <strong>{label}</strong>
        <span className="approach-range">
          <i />
        </span>
      </div>
    </div>
  );
}
