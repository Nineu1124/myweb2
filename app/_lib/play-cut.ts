import { pens, type Pen } from "./art";
import { still } from "./motion";
import type { SectionId } from "./site-content";

const { round, min, max } = Math;

// The route is live already. No timer, focus change or input capture on the navigation path.
export function playCut(
  kind: "cat" | SectionId,
  duration: number,
  setup: (p: Pen, w: number, h: number) => (t: number) => void,
) {
  if (still() || matchMedia("(forced-colors: active)").matches) return;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;
  const scale = min(5, max(2, round(innerWidth / 390)));
  const w = (canvas.width = round(innerWidth / scale));
  const h = (canvas.height = round(innerHeight / scale));
  canvas.className = kind === "cat" ? "cat-cut" : "section-cut";
  if (kind !== "cat") canvas.dataset.section = kind;
  canvas.setAttribute("aria-hidden", "true");
  const p = pens(context);
  const paint = setup(p, w, h);
  const contrast = matchMedia("(forced-colors: active)");
  const start = performance.now();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;

  function finish() {
    cancelAnimationFrame(frame);
    canvas.remove();
    contrast.removeEventListener("change", finish);
    reduced.removeEventListener("change", finish);
    document.removeEventListener("visibilitychange", finish);
    window.removeEventListener("pagehide", finish);
  }

  function draw(now: number) {
    const t = max(0, (now - start) / duration);
    if (t >= 1) return finish();
    paint(t);
    frame = requestAnimationFrame(draw);
  }
  contrast.addEventListener("change", finish);
  document.body.append(canvas);
  reduced.addEventListener("change", finish);
  document.addEventListener("visibilitychange", finish);
  window.addEventListener("pagehide", finish);
  draw(start);
  return finish;
}
