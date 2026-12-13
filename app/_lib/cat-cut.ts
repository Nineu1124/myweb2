import type { Pen } from "./art";
import { catColors, catPortrait } from "./cat";
import { playCut } from "./play-cut";

const ink = catColors["#"];
const paper = catColors.w;
const head = catPortrait.slice(0, 13);
const { sin, cos, PI, round, min, max } = Math;
const duration = 760;
const jump = (t: number, peak: number) => cos(min(0.5, Math.abs(t - peak) * 3.15) * PI) ** 2;

// Paw positions for reach, catch, tuck, push-off and flight. The head
// stays level while the shoulders and the tip of the tail rise and fall.
const stride = [
  [-13, -7, 11, 15],
  [-11, -6, 7, 12],
  [-7, -2, 4, 7],
  [-3, 1, 2, 4],
  [-6, -2, 7, 10],
  [-10, -5, 10, 14],
];

function run(p: Pen, t: number, leap: number) {
  const { box, line, oval, sprite } = p;
  const pose = leap > 0.4 ? 0 : Math.floor(t * 24) % stride.length;
  const rise = [1, 0, -1, 0, 1, 2][pose];
  const hip = -7 - rise;
  const toes = pose === 0 || pose === 5 ? -3 : -1;
  const feet = stride[pose];
  for (let i = 0; i < 4; i++) {
    const x = i < 2 ? -5 : 6;
    const y = toes - (i % 2 ? 0 : 1);
    const color = i % 2 ? ink : "#624359";
    line(x - 1, hip, feet[i] - 1, y, catColors.b);
    line(x + 2, hip, feet[i] + 2, y, catColors.b);
    line(x, hip, feet[i], y, color);
    line(x + 1, hip, feet[i] + 1, y, color);
    box(feet[i], y, 3, 1, i % 2 ? paper : "#a07479");
  }
  for (let i = 0; i < 15; i++) {
    const y = hip - 1 - i * 0.32 + sin(t * 28 - i * 0.33) * i * 0.16;
    box(-5 - i, y, 2, 4, catColors.b);
    box(-5 - i, y + 1, 2, 2, ink);
    box(-5 - i, y, 1, 1, i > 12 ? paper : catColors.p);
  }
  oval(0, hip, 10, 5, catColors.b);
  oval(0, hip, 9, 4, ink);
  box(-4, hip - 4, 9, 1, catColors.v);
  // The loose end of the scarf flutters out of phase with the tail.
  for (let i = 0; i < 15; i++) {
    box(5 - i, hip - 3 - i * 0.27 + sin(t * 36 - i * 0.5), 1, 2, catColors.r);
  }
  sprite(1, hip - 13, head, catColors);
  box(5, hip - 1, 9, 2, catColors.r);
  box(4, hip - 1, 4, 1, catColors.p);
}

function reel(p: Pen, width: number, depth: number, drift: number, accent: string) {
  if (depth < 1) return;
  const { box, dot } = p;
  box(0, 0, width, depth, "#100d1cf5");
  box(0, depth - 2, width, 2, "#47324c");
  box(0, depth - 1, width, 1, accent);
  for (let i = Math.floor(-drift / 10); i * 10 + drift < width; i++) {
    const x = i * 10 + drift;
    box(x, depth - 6, 4, 2, i % 4 ? "#695268" : "#a7767e");
    if (i % 3 === 0) box(x - 3, depth, 8, 1, "#ffdfba8a");
    dot(x, depth - 9 - Math.abs((i * 19) % 21), "#9e777c");
  }
}

// The page has already changed. Only the film edges move over it. This
// canvas never participates in layout, scrolling, focus or hit testing.
export function catCut(reverse: boolean, proof: boolean) {
  return playCut("cat", duration, (p, w, h) => {
    const { g } = p;
    if (reverse) g.setTransform(-1, 0, 0, 1, w, 0);
    const accent = proof ? "#91e5dc" : "#ff857b";
    const span = min(54, round(h * 0.17));
    const height = min(18, h * 0.07);
    const shade = g.createLinearGradient(0, h - 54, 0, h);
    shade.addColorStop(0, "#100d1c00");
    shade.addColorStop(1, "#100d1cc9");
    return (t) => {
      const opening = max(0, 1 - t / 0.4) ** 2;
      const exit = min(1, (1 - t) * 6);
      const track = round(8 * exit + (span - 8) * opening);
      const x = round(-15 + (w + 44) * (t + 0.025 * sin(t * 2 * PI)));
      const leap = jump(t, 0.54);
      const floor = h - track;
      const y = floor - round(height * leap);
      g.clearRect(0, 0, w, h);
      g.globalAlpha = exit;
      g.fillStyle = shade;
      g.fillRect(0, h - 54, w, 54);
      p.box(0, 0, w, h, `rgba(24,15,38,${0.24 * opening})`);
      const drift = round(t * 54);
      reel(p, w, round(span * opening), drift, accent);
      g.save();
      g.translate(0, h);
      g.scale(1, -1);
      reel(p, w, track, -drift, accent);
      g.restore();
      p.glow(x, y - 10, 33, accent + "50");
      // Short spark trails and glints settle on the sprocket holes.
      for (let i = 0; i < 11; i++) {
        const age = (t * 6 + i * 0.39) % 1;
        const u = x - 10 - age * (23 + (i % 4) * 9);
        const v =
          floor - 2 - sin(PI * age) * (4 + (i % 5) * 2) - height * jump(t - age * 0.1, 0.54);
        p.box(u, v, 1 + (1 - age) * 3, 1, i % 2 ? "#ffefbaba" : accent);
      }
      const tx = x + 28 + 4 * sin(t * PI * 3);
      const ty = floor - 15 - height * jump(t, 0.46);
      p.glow(tx, ty, 11, accent + "95");
      p.box(tx - 2, ty - 2, 5, 5, accent);
      p.box(tx - 2, ty - 2, 3, 2, paper);
      for (let i = 0; i < 4; i++) {
        const a = t * 5 + (i * PI) / 2;
        const d = 7 + sin(t * 28) * 2;
        p.dot(tx + d * cos(a), ty + d * sin(a), paper);
      }
      g.save();
      g.translate(x, y);
      run(p, t, leap);
      g.restore();
    };
  });
}
