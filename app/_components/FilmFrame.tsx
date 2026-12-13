"use client";
import { useLayoutEffect, useRef } from "react";
import { paintFrame, shifts } from "../_lib/film-frame";
import { ambientClock } from "../_lib/ambient";
import { sequence, still } from "../_lib/motion";
import { useProjection } from "./Projection";
const zero = [0, 0, 0];
export function FilmFrame({
  offsets = zero,
  scene = 0,
}: {
  offsets?: readonly number[];
  scene?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const previous = useRef<{ offsets: readonly number[]; scene: number; proof: boolean } | null>(
    null,
  );
  const { proof } = useProjection();
  useLayoutEffect(() => {
    const view = ref.current;
    const ctx = view?.getContext("2d");
    if (!ctx || !view) return;
    const old = previous.current;
    previous.current = { offsets, scene, proof };
    // Rasterize once, then advance just the changed strips in whole source pixels.
    const source = document.createElement("canvas");
    source.width = view.width;
    source.height = view.height;
    const project = paintFrame(source, offsets, scene, proof);
    if (!project) return;
    const play = () => {
      ctx.drawImage(source, 0, 0);
      if (scene === 4) return;
      return ambientClock(view, 10, (time) => {
        project(time);
        ctx.drawImage(source, 0, 0);
      });
    };
    if (!old || proof !== old.proof || still()) return play();
    let stop: (() => void) | undefined;
    const frames = scene === old.scene ? 9 : 12;
    const roll = sequence(frames, frames * 20, (i) => {
      if (i === frames) {
        stop = play();
        return;
      }
      const t = i / frames;
      if (scene !== old.scene) {
        // A mechanical shutter uncovers the new exposure from the centre.
        const w = Math.round(150 * (1 - (1 - t) ** 2));
        ctx.drawImage(source, 150 - w, 0, 2 * w, 120, 150 - w, 0, 2 * w, 120);
        ctx.fillStyle = proof ? "#91e5dc" : "#ffac83";
        ctx.fillRect(150 - w, 0, 1, 120);
        ctx.fillRect(149 + w, 0, 1, 120);
        return;
      }
      for (let j = 0; j < 3; j++) {
        const x = j * 100;
        const distance = shifts[old.offsets[j]] - shifts[offsets[j]];
        const y = Math.round(
          distance * (1 - t) ** 3 - Math.sign(distance) * Math.sin(t * Math.PI) * 2,
        );
        ctx.drawImage(source, x, 0, 100, 120, x, y, 100, 120);
        if (y) ctx.drawImage(source, x, 0, 100, 120, x, y - Math.sign(y) * 120, 100, 120);
      }
    });
    return () => {
      roll?.();
      stop?.();
      ctx.drawImage(source, 0, 0);
    };
  }, [offsets, scene, proof]);
  return <canvas ref={ref} className="negative" width={300} height={120} aria-hidden="true" />;
}
