"use client";

import { useLayoutEffect, useRef } from "react";
import { pens, type Pen } from "../../_lib/art";
import { ambientClock } from "../../_lib/ambient";
import { sequence } from "../../_lib/motion";
import { width, height } from "./paper";

export type Illustrator<S> = (
  pen: Pen,
  cover: boolean,
) => (frame: S, seconds: number, progress: number, previous: S) => void;

// A print keeps its clock when the reader interacts. A new gesture always
// supersedes the current exposure, without waiting for an animation to end.
export function Print<S>({
  illustrator,
  frame,
  cover = false,
  duration = 320,
}: {
  illustrator: Illustrator<S>;
  frame: S;
  cover?: boolean;
  duration?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef(frame);
  const update = useRef<(next: S, duration: number) => void>(undefined);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d");
    if (!g) return;
    g.imageSmoothingEnabled = false;
    const draw = illustrator(pens(g), cover);
    let current = last.current;
    let before = current;
    let time = 0,
      progress = 1;
    const render = () => draw(current, time, progress, before);
    let cancel: (() => void) | undefined;
    update.current = (next, duration) => {
      if (current === next) return;
      cancel?.();
      before = current;
      current = next;
      if (!duration) {
        progress = 1;
        render();
        return;
      }
      const steps = Math.max(3, Math.round(duration / 30));
      cancel = sequence(steps, duration, (step) => {
        progress = step / steps;
        render();
      });
    };
    const stop = ambientClock(canvas, cover ? 7 : 12, (t) => {
      time = t;
      render();
    });
    return () => {
      update.current = undefined;
      cancel?.();
      stop();
    };
  }, [illustrator, cover]);

  useLayoutEffect(() => {
    last.current = frame;
    update.current?.(frame, duration);
  }, [frame, duration]);

  return <canvas ref={ref} width={width} height={height} aria-hidden="true" />;
}
