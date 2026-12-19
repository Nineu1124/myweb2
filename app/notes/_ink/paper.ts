import { pens, type Pen } from "../../_lib/art";

export const ink = "#100e21";
export const cream = "#fff1c1";
export const gold = "#ffc471";
export const mint = "#8de9d8";
export const red = "#ff7168";
export const width = 192;
export const height = 96;

// Keep the intricate scenery on a backing canvas. Only the little moving
// parts are repainted while a print is in the viewport.
export function plate(paint: (p: Pen) => void, w = width, h = height) {
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const g = layer.getContext("2d")!;
  paint(pens(g));
  return layer;
}

export function wash({ g }: Pen, colors: string[], h = height, w = width) {
  const shade = g.createLinearGradient(0, 0, 0, h);
  colors.forEach((color, i) => shade.addColorStop(i / (colors.length - 1), color));
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
}

// A repeatable scatter pattern keeps the sky in register during a page turn.
export function noise(seed: number) {
  let n = seed;
  return (limit: number) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return Math.floor((n / 4294967296) * limit);
  };
}

export function cross({ box, dot }: Pen, x: number, y: number, r: number, color = cream) {
  if (r < 1) return dot(x, y, color);
  box(x - r, y, r * 2 + 1, 1, color);
  box(x, y - r, 1, r * 2 + 1, color);
  if (r >= 3) box(x - 1, y - 1, 3, 3, color);
  dot(x, y, "#fffbe3");
}
export function sparks(p: Pen, t: number, locations: number[][], color = cream) {
  locations.forEach(([x, y], i) => {
    const k = Math.floor((t * 4 + i * 7) % 17);
    if (k < 6) cross(p, x, y, Math.min(k, 5 - k), color);
    else p.dot(x, y, color + "96");
  });
}

export function stars(p: Pen, w: number, h: number, count: number) {
  const rand = noise(233);
  for (let i = 0; i < count; i++) {
    const x = rand(w),
      y = rand(h);
    const color = ["#ffcc9a", "#f5cbd4", "#b5a9e4", "#91e5dc"][i % 4];
    if (i % 25 === 1) cross(p, x, y, 1, color);
    else p.dot(x, y, color + (i % 3 ? "83" : "da"));
  }
}

export function hills(
  { box, dot }: Pen,
  w: number,
  floor: number,
  h: number,
  colors: string[],
  offset = 0,
) {
  colors.forEach((c, j) => {
    const rand = noise(39 + j);
    for (let x = 0; x < w; x++) {
      const t = x + offset + 120 * j;
      const rough =
        Math.sin(t * 0.045) * 0.46 +
        Math.sin(t * 0.106) * 0.34 +
        Math.cos(t * 0.231) * 0.19 +
        Math.sin(t * 0.58) * 0.07;
      const y = Math.round(floor + (j * 0.46 + rough) * h) + rand(2);
      box(x, y, 1, height - y, c);
      if ((x + j) % 3 !== 0) dot(x, y, "#ffb29038");
    }
  });
}

export function spruce({ box }: Pen, x: number, y: number, h: number, color: string) {
  box(x, y - h, 1, h, color);
  for (let i = 2; i < h - 1; i++) {
    const w = Math.floor(i * 0.19 + (i % 4) * 0.3);
    box(x - w, y - h + i, w * 2 + 1, 1, color);
  }
}

export function cloud({ box }: Pen, x: number, y: number, w: number, c: string) {
  box(x, y, w, 1, c);
  for (const [at, up, len] of [
    [0.17, 1, 0.44],
    [0.27, 2, 0.19],
    [0.66, 1, 0.18],
    [0.15, -2, 0.23],
    [0.59, -2, 0.33],
  ])
    box(x + at * w, y - up, len * w, 1, c);
}

export function ripples({ box }: Pen, y: number, n: number, color: string, w = width) {
  const rand = noise(46);
  for (let i = 0; i < n; i++) box(rand(w), y + rand(height - y), rand(15) + 1, 1, color);
}

// Cut out the shadow before painting, so the gradient and reflections on
// the glass show through the opening instead of a flat, opaque disc.
export function crescent({ dot, glow }: Pen, x: number, y: number, r: number) {
  glow(x, y, r * 2.5, "#ffb09655");
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      const outer = Math.hypot(i, j);
      const inner = Math.hypot(i - r * 0.38, j + r * 0.26) - (r - 0.8);
      if (outer > r + 0.2 || inner < 0) continue;
      const edge = inner < 1.5 && (i + j) % 2 === 0;
      dot(x + i, y + j, edge ? "#ffad78" : j > r * 0.62 ? "#ffce8c" : cream);
    }
  }
}
