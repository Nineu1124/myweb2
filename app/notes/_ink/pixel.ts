import type { Illustrator } from "./Canvas";
import type { Pen } from "../../_lib/art";
import { cream, gold, ink, mint, noise, plate, red, wash } from "./paper";

function cinema(p: Pen) {
  const { box, line, dot, oval, glow } = p;
  wash(p, ["#1b1026", "#432340", "#200f23"]);
  for (let i = 0; i < 192; i += 6) {
    box(i, 0, 3, 86, "#662037");
    box(i + 2, 0, 1, 86, "#af4342");
    box(i + 4, 0, 2, 86, "#320e27");
  }
  for (let i = 0; i < 6; i++) {
    oval(16 + i * 32, -3, 18, 12, gold);
    oval(16 + i * 32, -4, 18, 12, "#ae2d3b");
    oval(16 + i * 32, -5, 18, 10, "#82203c");
  }
  box(78, 8, 106, 73, ink);
  box(80, 10, 102, 68, gold);
  box(81, 11, 100, 66, "#453350");
  box(83, 13, 96, 62, "#292444");
  glow(123, 44, 60, "#ffcd9170");
  for (let y = 14; y < 75; y += 4) box(83, y, 96, 1, "#211e3c4d");
  box(74, 77, 114, 4, ink);
  box(76, 78, 110, 1, gold);
  for (let i = 0; i < 42; i++) {
    const x = 50 + i;
    const a = Math.floor(5 + i * 0.68);
    box(x, 45 - a, 1, 1 + 2 * a, "#ffdda373");
    if (i % 2) dot(x, 44 - a, cream);
  }
  glow(60, 44, 32, "#ffd682a0");
  // Cast-iron projector body, rack focus and folding legs.
  line(28, 57, 13, 88, ink);
  line(31, 57, 16, 88, ink);
  line(36, 57, 47, 88, ink);
  line(39, 57, 50, 88, ink);
  box(8, 34, 39, 26, ink);
  box(11, 36, 31, 17, "#513452");
  box(12, 36, 29, 1, "#ffa470");
  box(10, 55, 34, 2, "#9b5054");
  for (let i = 0; i < 6; i++) box(15 + i * 3, 40, 1, 9, ink);
  box(34, 40, 6, 4, gold);
  box(45, 40, 12, 11, ink);
  box(48, 39, 2, 12, "#975158");
  box(54, 37, 4, 16, ink);
  box(58, 38, 2, 14, cream);
  for (let i = 0; i < 10; i++) {
    oval(i * 21, 91, 10, 9, ink);
    oval(i * 21, 92, 9, 8, "#471832");
    box(i * 21 - 5, 84, 11, 1, "#a04650");
  }
  p.sprite(
    144,
    69,
    [
      "g........g",
      "##......##",
      "###....###",
      "##########",
      "##########",
      "##########",
      ".########.",
      "..#rrrr#..",
      "..######..",
      ".########.",
      "##########",
    ],
    { "#": ink, g: cream, r: red },
    2,
  );
  box(0, 92, 192, 4, ink);
}

export type ProjectionFrame = { away: boolean; count: boolean };
export const reel: Illustrator<ProjectionFrame> = (p, cover) => {
  const base = plate(cinema),
    { g, box, oval, glow, line, dot } = p;
  const dust = noise(7);
  const motes = Array.from({ length: 26 }, () => [dust(25), dust(18) - 9]);
  return (s, t, k, prev) => {
    g.drawImage(base, 0, 0);
    const clock = s.count ? 0 : t;
    for (const x of [16, 43]) {
      oval(x, 26, 14, 14, ink);
      oval(x, 26, 12, 12, gold);
      oval(x, 26, 11, 11, "#a56466");
      for (let j = 0; j < 5; j++) {
        const a = clock * 1.8 + (Math.PI * 2 * j) / 5;
        oval(x + Math.cos(a) * 7, 26 + Math.sin(a) * 7, 3, 3, ink);
      }
      oval(x, 26, 2, 2, cream);
    }
    for (const [a, b] of motes) {
      const x = (a + clock * 8) % 25;
      dot(60 + x, 45 + b * (1 + x / 15), cream);
    }
    for (let i = 0; i < 9; i++) {
      const x = 96 + (i % 3) * 15,
        y = 24 + Math.floor(i / 3) * 15;
      box(x - 1, y - 1, 13, 13, ink);
      box(x, y, 11, 11, i === 8 ? "#372239" : cream);
      if (i < 8 && s.count) {
        box(x + 1, y + 8, 9, 2, mint);
        dot(x + 4, y + 3, ink);
      }
    }
    box(149, 51, 17, 17, cream);
    box(151, 53, 13, 13, ink);
    const f = s.away ? k : 1 - k;
    const pos = s.away === prev.away ? (s.away ? 1 : 0) : f;
    const jump = Math.sin(pos * Math.PI);
    const x = 131 + 26 * pos,
      y = 59 - 26 * jump;
    glow(x, y, 20, "#ff514daa");
    box(x - 5, y - 5, 11, 11, red);
    box(x - 4, y - 4, 8, 1, "#ffb582");
    if ((s.count && s.away) || cover) {
      const y = 37 + Math.round(Math.sin(clock * 3));
      line(153, y, 157, y + 4, gold);
      line(161, y, 157, y + 4, gold);
      box(156, y - 8, 3, 12, gold);
    }
  };
};
