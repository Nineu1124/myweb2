"use client";
import { useRef, useLayoutEffect } from "react";
import { ambientClock } from "../_lib/ambient";
import { labelArt } from "../_lib/label-art";
import type { ProjectId } from "../_lib/projects";

export function LabelArt({ id }: { id: ProjectId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const paint = labelArt(canvas, id);
    if (paint) return ambientClock(canvas, 9, paint);
  }, [id]);
  return (
    <canvas className="label-art enhanced" width={160} height={80} ref={ref} aria-hidden="true" />
  );
}
