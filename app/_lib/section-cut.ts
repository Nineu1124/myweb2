import type { Pen } from "./art";
import { playCut } from "./play-cut";
import type { SectionId } from "./site-content";

const { round: r, sin, cos, PI, min, max } = Math;
const paper = "#fff2cf",
  dark = "#100e20",
  gold = "#ffbc71",
  plum = "#583859";
const clamp = (n: number) => min(1, max(0, n));
const out = (n: number) => 1 - (1 - clamp(n)) ** 3;

type Shot = (p: Pen, w: number, h: number, t: number, c: string) => void;
function spark(p: Pen, x: number, y: number, d: number, c: string) {
  p.box(x - d, y, d * 2 + 1, 1, c);
  p.box(x, y - d, 1, d * 2 + 1, c);
  p.dot(x, y, paper);
}

// A notched cartridge drops into the reader. The two rails light on impact.
const load: Shot = (p, w, h, t, c) => {
  const { box, glow, line } = p;
  const x = r(w / 2),
    floor = h - 14 + r(26 * clamp((t - 0.72) * 3.6) ** 2);
  const drop = clamp((t - 0.09) / 0.39);
  const y = floor - 50 + r(36 * drop ** 2 + 5 * sin(PI * clamp((t - 0.48) * 6)));
  const hit = out((t - 0.47) * 2.3);
  for (let i = 0; i < 5; i++) box(x - 10 + i * 5, y - 10 - (i % 3) * 3, 1, 10, c + "77");
  glow(x, y + 13, 38, c + "76");
  box(x - 16, y, 32, 31, dark);
  box(x - 18, y + 4, 36, 23, dark);
  box(x - 15, y + 1, 30, 24, "#554966");
  box(x - 15, y + 1, 30, 1, paper);
  box(x - 13, y + 4, 26, 16, dark);
  box(x - 12, y + 5, 24, 14, c);
  for (let i = 0; i < 3; i++) {
    line(x - 3 + i, y + 8, x + 2 + i, y + 11, dark);
    line(x - 3 + i, y + 15, x + 2 + i, y + 12, dark);
  }
  for (let i = -4; i < 5; i++) box(x + i * 3 - 1, y + 24, 2, 6, gold);
  box(0, floor, w, 32, dark);
  box(0, floor, w, 1, plum);
  box(x - 26, floor - 3, 52, 6, dark);
  box(x - 24, floor - 2, 48, 2, "#90768a");
  box(x - 17, floor + 3, 34, 2, c);
  const d = r(w * hit * 0.52);
  for (const side of [-1, 1]) {
    const front = x + side * d;
    box(x, floor, side * d, 2, c);
    if (hit > 0) {
      glow(front, floor, 18, c + "da");
      spark(p, front, floor, 5, paper);
      for (let i = 0; i < 13; i++) {
        const a = clamp((t - 0.47) * 2.2);
        box(
          x + side * (15 + a * (12 + i * 6)),
          floor - 3 - sin(PI * a) * (8 + ((i * 17) % 28)),
          2,
          2,
          i % 2 ? gold : paper,
        );
      }
    }
  }
};

// A lit attic appears between two opening shutters, then the sill slips away.
const windowLight: Shot = (p, w, h, t, c) => {
  const { box, line, glow, oval } = p;
  const x = r(w / 2),
    y = h - 46 + r(53 * clamp((t - 0.67) * 3) ** 2);
  const sun = out(t * 2);
  glow(x, y + 24, 82, "#ffb45599");
  box(x - 32, y - 3, 65, 48, dark);
  box(x - 30, y - 1, 61, 46, "#8b595c");
  for (let i = 0; i < 6; i++)
    box(
      x - 28,
      y + 1 + i * 7,
      57,
      7,
      ["#52416c", "#a25b73", "#e1746e", "#ffb16e", "#ffda85", paper][i],
    );
  oval(x + 13, y + 26 - r(sun * 14), 6, 6, paper);
  for (let i = 0; i < 8; i++) box(x - 28 + i * 7, y + 28 - (i % 3) * 3, 8, 22, plum);
  box(x - 1, y, 2, 45, dark);
  box(x - 30, y + 18, 60, 2, dark);
  const lift = clamp((t - 0.16) * 6);
  const catY = y + 28 + r(16 * (1 - lift));
  p.sprite(
    x - 17,
    catY,
    [
      "#.........#",
      "#b#.....#b#",
      "#bb#####bb#",
      "###########",
      "###########",
      "##ww###ww##",
      "##ww###ww##",
      "###########",
      ".rrrrrrrrr.",
      "..#######..",
      ".#########.",
      ".#########.",
      "###########",
      "ww#######ww",
    ],
    { "#": dark, w: paper, b: plum, r: c },
  );
  for (let i = 0; i < 10; i++)
    line(
      x - 9 + i,
      catY + 12 - i * 0.5,
      x - 8 + i,
      catY + 11 - i * 0.5 + sin(i * 0.45 + t * 16) * 2,
      dark,
    );
  for (const side of [-1, 1]) {
    const edge = x + side * r(sun * 30);
    const width = side * (32 - r(sun * 25));
    box(edge, y - 2, width, 46, dark);
    for (let i = 0; i < 7; i++) {
      box(edge, y + i * 6, width, 5, plum);
      box(edge, y + i * 6, width, 1, "#986464");
    }
    box(edge, y - 1, side * 2, 43, gold);
    for (let i = 0; i < 6; i++) {
      const px = x + side * (30 + i * 9 + sun * 16),
        py = y + 36 - ((i * 11 + t * 49) % 46);
      if (i % 3) p.dot(px, py, gold);
      else spark(p, px, py, 1, c);
    }
  }
  box(x - 43, y + 43, 86, 23, dark);
  box(x - 42, y + 43, 84, 2, c);
  box(0, y + 49, w, 16, dark);
  box(0, y + 48, w, 1, plum);
};

// Each leaf turns about a fixed spine. Its free edge follows a half-circle.
const pages: Shot = (p, w, h, t, c) => {
  const { box, line, glow } = p;
  const x = r(w / 2),
    y = h - 12 + r(46 * (1 - out(t * 6) + clamp((t - 0.76) * 4) ** 2));
  glow(x, y - 12, 52, c + "64");
  box(x - 41, y - 25, 82, 33, dark);
  box(x - 39, y - 22, 78, 28, c);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 35; i++) {
      const u = x + i * side,
        rise = r(sin(i * 0.086) * 3);
      box(u, y - 26 - rise, side, 30, "#ab7462");
      box(u, y - 28 - rise, side, 29, i < 4 ? "#dec198" : paper);
      for (let j = 0; j < 4; j++) {
        if (i > 6 && i < 30 - (j % 2) * 6) p.dot(u, y - 21 - rise + j * 5, j ? plum : c);
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = clamp((t - i * 0.105) * 2.3) * PI;
    if (a <= 0 || a >= PI) continue;
    for (let j = 0; j < 36; j++) {
      const rise = r(sin(a) * j * 0.6 + sin(j * 0.086) * 3);
      box(x + cos(a) * j, y - 29 - rise, 1, 29, cos(a) > 0 ? "#f4cf97" : "#fffae7");
      p.dot(x + cos(a) * j, y - 29 - rise, gold);
    }
  }
  const tip = x - 66 + out(t * 1.32) * 100,
    v = y - 8 + sin(t * 58) * 2;
  for (let j = 0; j < 18; j++) {
    const b = r(4 * sin((j / 18) * PI));
    box(tip + j, v - j * 1.35, 1 + b, 3, j % 6 ? c : paper);
  }
  line(tip - 1, v + 1, tip + 17, v - 22, plum);
  for (let j = 0; j < 10; j++) {
    const a = (t * 1.4 + j * 0.23) % 1;
    spark(p, tip - a * (48 + j * 7), v - 32 * sin(a * PI) - (j % 4) * 5, j % 2, c);
  }
};

// A stamped letter follows a dotted flight path to a pulsing receiver.
const post: Shot = (p, w, h, t, c) => {
  const { box, line, glow } = p;
  const path = (a: number) => [
    r(-20 + (w * 0.82 + 20) * a),
    r(h - 19 - min(46, h * 0.19) * sin(PI * a) + 6 * sin(PI * a * 2)),
  ];
  const progress = clamp(t * 1.48);
  const [x, y] = path(progress);
  const [end, v] = path(1);
  for (let i = 0; i < 56; i++) {
    const a = i / 56;
    const [u, b] = path(a);
    if (a < progress && a > t * 1.85 - 0.83) box(u, b, 3, 1, i % 3 ? c : paper);
  }
  for (let i = 0; i < 3; i++) {
    const d = r(out((t - 0.59 - i * 0.06) * 3) * (31 + i * 12));
    if (!d) continue;
    for (let j = 0; j < 88; j++) {
      const a = (2 * PI * j) / 88;
      p.dot(end + cos(a) * d, v + sin(a) * d, i === 1 ? paper : c);
    }
  }
  glow(end, v, 19, c + "88");
  spark(p, end, v, 4, c);
  if (t > 0.77) return;
  glow(x, y, 30, c + "96");
  box(x - 15, y - 10, 31, 21, dark);
  box(x - 13, y - 8, 27, 17, paper);
  for (const side of [-1, 1]) {
    line(x + 13 * side, y + 7, x, y - 2, "#b3816b");
    line(x + 13 * side, y - 8, x, y + 2, plum);
    line(x + 13 * side, y - 7, x, y + 3, "#cf9a76");
  }
  box(x - 2, y, 5, 5, c);
  box(x - 1, y + 1, 2, 1, paper);
  for (let i = 0; i < 3; i++)
    box(x - 20 - i * 4, y - 5 + i * 4, -6 - i * 3, 1, i === 1 ? paper : c);
};

const shots: Record<SectionId, Shot> = {
  projects: load,
  about: windowLight,
  notes: pages,
  contact: post,
};
export function sectionCut(section: SectionId, proof: boolean) {
  return playCut(section, 820, (p, w, h) => {
    const { g } = p;
    const shade = g.createLinearGradient(0, h - 105, 0, h);
    shade.addColorStop(0, "#0e091b00");
    shade.addColorStop(1, "#0e091bf5");
    const c = proof ? "#91e5dc" : "#ff857b";
    return (t) => {
      g.clearRect(0, 0, w, h);
      g.globalAlpha = clamp((1 - t) * 5);
      g.fillStyle = shade;
      g.fillRect(0, h - 105, w, 105);
      shots[section](p, w, h, t, c);
    };
  });
}
