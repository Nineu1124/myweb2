"use client";
import { useProjection } from "./Projection";
import { useWorld } from "./World";
import { useLayoutEffect, useRef } from "react";
// A single painted eye looks back. Only redraw on input, never on an idle loop.
function look(g: CanvasRenderingContext2D, x: number, y: number) {
  const r = Math.round;
  g.clearRect(0, 0, 65, 65);
  for (let i = -31; i <= 31; i++) {
    for (let j = -31; j <= 31; j++) {
      const d = i * i + j * j;
      if (d > 978) continue;
      const eye = Math.abs(j) < 15 * Math.cos(i / 19);
      let ink =
        d > 915
          ? "#ffe5ba"
          : (i + j) % 2 === 0 && j > 10
            ? "#a4515b"
            : j > 0
              ? "#ee8776"
              : "#ffc097";
      if (eye) {
        const dx = i - x,
          dy = j - y,
          iris = dx * dx + dy * dy;
        ink = iris < 60 ? "#100e1c" : iris < 128 ? "#d6525c" : iris < 157 ? "#431c3d" : "#ffeac6";
        if (Math.abs(dx + 3) < 2 && Math.abs(dy + 3) < 2) ink = "#fff6d3";
      } else if (Math.abs(j) < 17 * Math.cos(i / 19) + 1) ink = "#2c192d";
      g.fillStyle = ink;
      g.fillRect(r(i) + 32, r(j) + 32, 1, 1);
    }
  }
}

export function Moon({ awake, onChange }: { awake: boolean; onChange: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { phase } = useWorld();
  const { proof } = useProjection();
  const orb = proof || phase === "night" ? "月亮" : "太阳";
  useLayoutEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!awake || !g || !c) return;
    look(g, 4, 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function follow(e: PointerEvent) {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = c!.getBoundingClientRect();
        look(
          g!,
          Math.round(10 * Math.tanh((e.clientX - box.x - box.width / 2) / 190)),
          Math.round(4 * Math.tanh((e.clientY - box.y - box.height / 2) / 110)),
        );
      });
    }
    window.addEventListener("pointermove", follow);
    return () => {
      window.removeEventListener("pointermove", follow);
      cancelAnimationFrame(frame);
    };
  }, [awake]);
  return (
    <button
      className="moon enhanced"
      id="orb"
      aria-label={awake ? "让" + orb + "合眼" : "敲一敲" + orb}
      aria-pressed={awake}
      onClick={onChange}
    >
      {awake && <canvas width={65} height={65} ref={ref} aria-hidden="true" />}
    </button>
  );
}
