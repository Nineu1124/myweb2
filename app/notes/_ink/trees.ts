import type { Illustrator } from "./Canvas";
import type { Pen } from "../../_lib/art";
import { cream, gold, ink, mint, noise, plate, red, sparks, stars, wash } from "./paper";

export type Author = 0 | 1;
export type Writes = { split: boolean; saved: Author[] };
export const firstWrite: Writes = { split: false, saved: [] };
export const showBoth: Writes = { split: true, saved: [0, 1] };
const cyan = "#4392a0",
  plum = "#964565";

function racks(p: Pen) {
  const { box, glow, dot, line } = p;
  wash(p, ["#0c0f25", "#242350", "#3c3660", "#1d172c"]);
  glow(39, 34, 53, "#38d6c43e");
  glow(153, 34, 53, "#ff685f55");
  stars(p, 192, 42, 72);
  for (let i = 0; i < 4; i++) {
    for (let x = 0; x < 192; x++) dot(x, -6 + i * 4 + Math.sin(x * 0.023 + i * 0.75) * 9, ink);
  }
  const rand = noise(24);
  for (const x of [0, 73, 106, 176]) {
    box(x, 35, 13, 35, ink);
    for (let j = 0; j < 5; j++) {
      box(x + 1, 37 + j * 6, 11, 5, "#352f57");
      box(x + 2, 39 + j * 6, 5, 1, "#727598");
      dot(x + 10, 39 + j * 6, rand(3) ? mint : red);
    }
  }
  box(0, 65, 192, 31, "#231934");
  for (let i = 0; i < 14; i++) line(96 + (i - 7) * 11, 65, 96 + (i - 7) * 22, 96, "#443253");
  for (let i = 0; i < 7; i++) box(0, 65 + i * i, 192, 1, "#543757");
  box(0, 65, 192, 1, "#a46c87");
}
function terminal(p: Pen, x: number, i: Author, t: number, written: boolean, typing: boolean) {
  const { box, dot, glow, oval, line } = p;
  const light = i ? red : mint,
    edge = i ? plum : cyan;
  oval(x, 75, 32, 4, ink);
  box(x - 23, 51, 46, 17, ink);
  box(x - 21, 56, 42, 10, "#50405e");
  box(x - 15, 60, 20, 2, ink);
  box(x + 12, 60, 4, 2, written ? gold : light);
  box(x - 25, 18, 50, 39, ink);
  box(x - 23, 16, 46, 43, ink);
  box(x - 23, 19, 46, 36, edge);
  box(x - 21, 18, 42, 38, edge);
  box(x - 21, 18, 42, 2, light);
  box(x - 21, 21, 40, 31, ink);
  box(x - 20, 23, 38, 27, "#121832");
  box(x - 18, 24, 34, 24, i ? "#3a1c38" : "#0d333e");
  glow(x, 35, 18, light + "2e");
  for (let y = 26; y < 49; y += 2) box(x - 18, y, 34, 1, ink + "32");
  for (let j = 0; j < 3; j++) box(x + 20, 30 + j * 3, 2, 1, ink);
  const up = typing ? 2 : Math.round(Math.sin(t * 2 + i));
  const y = 36 - up;
  box(x - 10, y - 6, 19, 13, light);
  box(x - 12, y - 4, 23, 8, light);
  box(x - 9, y - 4, 17, 9, ink);
  box(x - 1, y - 10, 1, 5, light);
  box(x - 2, y - 11, 3, 3, gold);
  for (const u of [-6, 2]) {
    box(x + u, y - 2, 3, ((t + i) * 1.1) % 4 > 3.65 ? 1 : 4, light);
    if (written) dot(x + u + 1, y - 1, cream);
  }
  if (written) {
    line(x - 3, y + 1, x - 1, y + 3, light);
    line(x - 1, y + 3, x + 1, y + 1, light);
  }
  box(x - 3, y + 8, 5, 1, light);
  for (let row = 0; row < 8; row++) box(x - 21 - row * 0.6, 68 + row, 42 + row * 1.2, 1, "#907590");
  for (let row = 0; row < 3; row++) {
    for (let j = 0; j < 10; j++)
      box(x - 20 + j * 4, 69 + row * 2, 3, 1, typing && (j + row) % 3 === 0 ? light : ink);
  }
  box(x - 9, 74, 18, 1, ink);
}

function sheet(p: Pen, x: number, y: number, tint: string) {
  const { box, dot } = p;
  box(x - 10, y - 11, 21, 24, ink);
  box(x - 8, y - 10, 17, 21, cream);
  box(x + 3, y - 10, 6, 6, tint);
  box(x - 6, y - 7, 6, 2, "#695071");
  for (let i = 0; i < 3; i++) box(x - 6, y - 2 + i * 3, 10 + (i % 2) * 3, 1, "#8e6a73");
  box(x - 6, y + 7, 13, 3, tint);
  dot(x + 7, y - 9, ink);
}

export const trees: Illustrator<Writes> = (p, cover) => {
  const base = plate(racks);
  const { g, box, dot, glow, line } = p;
  return (s, t, k, prev) => {
    g.drawImage(base, 0, 0);
    sparks(p, t, [
      [79, 19],
      [105, 10],
      [122, 17],
      [13, 10],
      [182, 26],
    ]);
    const active = s.saved.at(-1);
    const toggled = s.split !== prev.split;
    const split = s.split ? (toggled ? k : 1) : toggled ? 1 - k : 0;
    const shifting = toggled && k < 1;
    const running = active !== undefined && !toggled && k < 1;
    for (const i of [0, 1] as const) {
      const x = i ? 154 : 38,
        dir = i ? 1 : -1;
      const c = i ? red : mint;
      const end = 96 + dir * 14 * split;
      const anim = running && active === i;
      terminal(p, x, i, t, s.saved.includes(i), anim);
      for (let d = 0; d < 3; d++) {
        line(x + d, 79, x + d, 87, ink);
        line(x, 86 + d, end, 86 + d, ink);
        line(end + d, 87, end + d, 68, ink);
      }
      line(x + 1, 79, x + 1, 87, c);
      line(x + 1, 87, end, 87, c);
      line(end + 1, 87, end + 1, 68, c);
      if ((s.split && !shifting) || (!s.split && i === 0) || shifting) {
        const writer = s.split ? (s.saved.includes(i) ? i : undefined) : active;
        const shade = writer === undefined ? gold : writer ? red : mint;
        glow(end, 57, 21, shade + "66");
        sheet(p, end, 55, shade);
      }
      if (anim || cover) {
        const u = anim ? k : (t * 0.55 + i * 0.4) % 1;
        const px = x + (end - x) * Math.min(1, u / 0.68);
        const py = 87 - 18 * Math.max(0, (u - 0.68) / 0.32);
        glow(px, py, 7, c + "be");
        box(px - 2, py - 2, 5, 5, c);
        box(px - 1, py - 1, 3, 3, cream);
      }
    }
    for (const i of [-1, 1]) {
      line(96, 16, 96, 24, gold);
      line(96, 24, 96 + i * 14 * split, 31, gold);
      box(95 + i * 14 * split, 31, 3, 6, gold);
      dot(96 + i * 14 * split, 38, cream);
    }
    box(92, 12, 9, 7, ink);
    box(93, 13, 7, 5, gold);
    box(95, 14, 3, 3, ink);
  };
};
