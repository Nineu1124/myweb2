"use client";

import { useLayoutEffect, useRef } from "react";
import { landscape, paintTitle } from "../_lib/pixels";
import { paintSectionIcon } from "../_lib/section-icon";
import type { SectionId } from "../_lib/site-content";
import { ambientClock } from "../_lib/ambient";
import { nightPainter } from "../_lib/night";
import { sequence, still } from "../_lib/motion";
import { useWorld } from "./World";
import { useProjection } from "./Projection";

export function Wordmark() {
  return (
    <h1>
      <canvas aria-hidden="true" width={344} height={80} ref={paintWord} />
      <span>nineu</span>
    </h1>
  );
}
function paintWord(c: HTMLCanvasElement | null) {
  if (!c) return;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  paintTitle(c);
  const title = document.createElement("canvas");
  title.width = c.width;
  title.height = c.height;
  title.getContext("2d")?.drawImage(c, 0, 0);
  // A band of reflected light follows the pixel edges. Between passes
  // the wordmark sleeps for twelve seconds, with no redraws.
  return ambientClock(c, 16, (time) => {
    const phase = (time + 9) % 14;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(title, 0, 0);
    if (phase >= 2) return 14 - phase;
    ctx.globalCompositeOperation = "source-atop";
    for (let y = 0; y < c.height; y += 8) {
      const x = 8 * Math.round(phase * 29 - y / 16) - 64;
      ctx.fillStyle = "#8be9ed63";
      ctx.fillRect(x - 8, y, 8, 8);
      ctx.fillStyle = "#ffffffbb";
      ctx.fillRect(x, y, 32, 8);
      ctx.fillStyle = "#ffbe8f59";
      ctx.fillRect(x + 40, y, 8, 8);
    }
    ctx.globalCompositeOperation = "source-over";
  });
}

export function SectionIcon({ section }: { section: SectionId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const icon = ref.current;
    if (!icon) return;
    paintSectionIcon(icon, section);
    const link = icon.closest("a");
    if (!link) return;
    let end: (() => void) | undefined;
    let last = -Infinity;
    const play = () => {
      if (still() || performance.now() - last < 180) return;
      last = performance.now();
      end?.();
      end = sequence(12, 570, (i) => paintSectionIcon(icon, section, i % 12));
    };
    link.addEventListener("pointerenter", play);
    link.addEventListener("focus", play);
    return () => {
      link.removeEventListener("pointerenter", play);
      link.removeEventListener("focus", play);
      end?.();
    };
  }, [section]);
  return <canvas ref={ref} className="section-icon" width={20} height={18} aria-hidden="true" />;
}

// The two layers share one integer pixel grid, even after a phone rotates.
export function PixelSky({ strip = false }: { strip?: boolean }) {
  const { proof } = useProjection();
  const { phase, hour } = useWorld();
  const ref = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!;
    const layer = overlay.current!;
    let stop: (() => void) | undefined;
    let width = -1,
      height = -1;
    const draw = () => {
      if (width === c.clientWidth && height === c.clientHeight) return;
      width = c.clientWidth;
      height = c.clientHeight;
      stop?.();
      const layered = !!layer.getContext("2d");
      const moon = landscape(c, proof, strip, layered, phase);
      if (!moon) return;
      if (layered) stop = ambientClock(layer, strip ? 6 : 12, nightPainter(layer, moon, hour));
      if (strip) return;
      const screen = c.parentElement;
      screen?.style.setProperty("--cat-x", (100 * moon.perch[0]) / moon.w + "%");
      screen?.style.setProperty("--cat-y", (100 * (moon.perch[1] - 8)) / moon.h + "%");
      screen?.style.setProperty("--moon-x", moon.left + "%");
      screen?.style.setProperty("--moon-y", moon.top + "%");
      screen?.style.setProperty("--moon", moon.size + "px");
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(c);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [proof, strip, phase, hour]);
  return (
    <>
      <canvas className="land" aria-hidden="true" ref={ref} />
      <canvas className="land night" aria-hidden="true" ref={overlay} />
      <div className="glass" />
      <div className="vignette" />
    </>
  );
}
