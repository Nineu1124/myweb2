import { pens, postcard } from "./art";
import { drawCat } from "./cat";
import { finale, found } from "./memories";
import { light, type Phase } from "./light";
import { decorate, printPhoto } from "./souvenirs";

// Coordinates are also the keyboard / touch hit map, on a 360 × 166 grid.
export const objects = [
  ["books", "书架", 12, 21, 64, 65],
  ["calendar", "日历", 91, 25, 43, 43],
  ["window", "窗户", 145, 12, 109, 56],
  ["photo", "相片", 272, 23, 60, 49],
  ["game", "游戏机", 12, 94, 66, 49],
  ["desk", "电脑", 98, 75, 74, 53],
  ["cat", "猫窝", 190, 115, 62, 48],
  ["record", "唱片机", 274, 87, 73, 48],
] as const;
export type ObjectId = (typeof objects)[number][0];
export function drawRoom(
  target: HTMLCanvasElement,
  phase: Phase,
  hour: number,
  playing: boolean,
  proof: boolean,
  mask = 0,
  pinned = -1,
  projected = false,
) {
  const display = target.getContext("2d");
  if (!display) return;
  const base = document.createElement("canvas");
  base.width = 360;
  base.height = 166;
  const p = pens(base.getContext("2d")!);
  const { box, dot, line, oval, glow } = p;
  const { sin, round: r } = Math;
  const black = "#100e1d",
    ink = "#1a1427",
    shadow = "#271c32",
    indigo = "#382643",
    plum = "#513049",
    wine = "#74374c",
    cherry = "#b74e54",
    coral = "#f07965",
    gold = "#ffc981",
    ivory = "#ffedbc",
    teal = "#65b9ac",
    mint = "#a3f4cc",
    green = "#337777",
    blue = "#355670",
    orchid = "#9b6990",
    peach = "#e6a182";
  const [, , warm, sun] = light[phase];
  const palette = [wine, cherry, coral, teal, green, blue, orchid, peach, plum];
  let seed = 47;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function frame(x: number, y: number, w: number, h: number, c: string, border = black) {
    box(x - 1, y - 1, w + 2, h + 2, border);
    box(x, y, w, h, c);
  }
  function plank(x: number, y: number, w: number) {
    frame(x, y, w, 5, plum);
    box(x, y, w, 2, "#975051");
    box(x, y, w, 1, peach);
    for (let i = 0; i < w / 7; i++) box(x + rnd() * (w - 4), y + 2, 2, 1, wine);
  }
  function foliage(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const a = x + sin(i * 0.63) * 3;
      box(a, y + i * 2, 1, 3, green);
      const left = i % 2;
      box(a - (left ? 4 : 0), y + i * 2, 5, 2, green);
      box(a - (left ? 5 : -2), y + i * 2 - 1, 3, 1, i % 3 ? teal : mint);
    }
  }
  function books(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const h = r(rnd() * 6) + 7,
        w = r(rnd() * 2) + 2;
      const c = palette[r(rnd() * 8)];
      box(x, y - h, w, h, c);
      box(x, y - h + 2, w, 1, i % 2 ? gold : plum);
      box(x, y - 2, w, 1, ink);
      box(x, y - h, 1, h, c + "9f");
      x += w + 1;
    }
  }
  box(0, 0, 360, 166, ink);
  box(0, 0, 360, 121, indigo);
  for (let x = 0; x < 360; x += 9) {
    box(x, 0, 1, 121, shadow);
    box(x + 1, 1, 1, 120, "#67415b55");
    box(x + 3, 0, 5, 120, x % 2 ? "#180f2622" : "#6b435b22");
  }
  for (let i = 0; i < 1300; i++) box(rnd() * 360, rnd() * 126, 1, 1 + rnd() * 5, "#170f242a");
  glow(202, 36, 153, warm + "72");
  glow(94, 79, 86, "#ff854b68");
  box(0, 120, 360, 46, "#352238");
  for (let i = 0; i < 6; i++) {
    const y = 120 + i * 9;
    box(0, y, 360, 1, black);
    box(0, y + 1, 360, 1, plum);
    for (let j = 0; j < 70; j++) {
      const x = rnd() * 360;
      box(x, y + 2 + rnd() * 5, rnd() * 12, 1, i % 2 ? "#21152577" : "#84505655");
    }
    for (let j = 0; j < 5; j++) box((i % 2) * 32 + j * 80, y, 1, 9, shadow);
  }
  for (const x of [0, 78, 256, 348]) {
    box(x, 0, 9, 123, shadow);
    box(x, 0, 2, 118, plum);
    box(x + 7, 0, 2, 125, black);
  }
  for (const x of [9, 82, 256, 345]) line(x, 0, x + (x % 2 ? 39 : -39), 41, ink);
  for (let j = 0; j < 8; j++) {
    line(j, 54, 52 + j, 0, ink);
    line(359 - j, 54, 307 - j, 0, ink);
  }
  box(0, 0, 360, 6, black);
  box(0, 6, 360, 3, plum);
  // Recessed sash, glass, mullions and gathered curtains.
  frame(140, 10, 118, 73, ink);
  frame(145, 12, 107, 62, wine);
  postcard(p, 148, 14, 102, 58, phase);
  for (const x of [158, 166, 219, 224])
    for (let i = 0; i < 3; i++) line(x + i, 16, x - 10 + i, 36, "#fff4ce25");
  for (const x of [174, 199, 225]) {
    box(x, 13, 3, 60, shadow);
    box(x + 2, 14, 1, 57, plum);
  }
  box(146, 32, 105, 2, shadow);
  box(146, 34, 105, 1, plum);
  plank(136, 74, 126);
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 65; j++) {
      const n = r(7 + (12 * (Math.cos(j * 0.056 + 1) + 1)) / 2 + 6 * Math.max(0, 1 - j / 16));
      const x = i ? 258 - n : 140;
      box(x, 9 + j, n, 1, wine);
      for (let k = 0; k < n - 1; k++) if ((k + 1) % 6 < 2) dot(i ? 257 - k : 140 + k, 9 + j, plum);
      dot(i ? x : x + n - 1, 9 + j, coral);
    }
    box(i ? 248 : 140, 49, 10, 2, gold);
  }
  for (let i = 0; i < 9; i++) box(168 + i * 6, 72 - (i % 4), 4, 2 + (i % 4), palette[(i * 7) % 9]);
  // Left shelving, clock and trailing pothos.
  frame(12, 23, 61, 98, plum);
  frame(16, 27, 53, 90, ink);
  books(18, 42, 11);
  books(19, 61, 6);
  books(41, 80, 6);
  for (let j = 0; j < 3; j++) {
    box(48 + j, 58 - j * 4, 17, 3, palette[3 + j * 2]);
    box(50 + j, 59 - j * 4, 14, 1, peach);
    box(19 + j, 77 - j * 4, 16, 3, palette[6 - j]);
    box(20 + j, 78 - j * 4, 15, 1, ivory);
  }
  for (const y of [22, 42, 61, 80]) plank(11, y, 63);
  frame(25, 15, 13, 7, cherry);
  box(23, 14, 17, 2, coral);
  foliage(27, 10, 7);
  foliage(20, 15, 13);
  oval(58, 16, 7, 7, black);
  oval(58, 16, 6, 6, coral);
  oval(58, 16, 5, 5, ivory);
  line(58, 16, 58, 12, ink);
  line(58, 16, 61, 18, ink);
  // Desk calendar with an inked square, and the contact prints on a cord.
  frame(98, 30, 29, 29, "#bb8576");
  box(98, 30, 29, 6, cherry);
  box(99, 36, 27, 20, ivory);
  for (let i = 0; i < 6; i++) box(101 + i * 4, 28, 1, 4, black);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) box(101 + 4 * i, 39 + 4 * j, 2, 2, i === 5 ? cherry : plum);
  frame(118, 50, 4, 4, coral, wine);
  box(119, 51, 2, 2, ivory);
  line(266, 24, 318, 33, ink);
  line(318, 33, 350, 21, ink);
  for (let i = 0; i < 3; i++) {
    const x = 269 + i * 24,
      peg = x + 9,
      y = r(peg <= 318 ? 24 + ((peg - 266) * 9) / 52 : 33 - ((peg - 318) * 12) / 32) + 3;
    frame(x, y, 19, 23, peach);
    box(x + 1, y, 18, 22, ivory);
    postcard(p, x + 2, y + 2, 15, 15, (["day", "dusk", "night"] as const)[i], i);
    if (i === 1 && pinned >= 0) {
      p.g.save();
      p.g.translate(x + 1, y + 2);
      printPhoto(p, pinned, 17, 15);
      p.g.restore();
      box(x + 8, y + 19, 4, 1, cherry);
    }
    box(x + 8, y - 4, 3, 6, coral);
    box(x + 8, y - 4, 1, 5, gold);
  }
  // Mat under the desk.
  oval(177, 149, 105, 18, ink);
  oval(177, 148, 103, 17, wine);
  oval(177, 148, 100, 16, cherry);
  oval(177, 148, 94, 15, indigo);
  for (let i = -9; i <= 9; i++) {
    const q = r(13 * Math.sqrt(1 - (i / 10) ** 2));
    for (const side of [-1, 1]) box(174 + i * 10, 148 + side * q, 6, 1, peach);
  }
  for (let i = 0; i < 4; i++) oval(157, 149, 44 - i * 3, 8 - i, i % 2 ? wine : plum);
  // Drawers, brass handles, cables, tower and keyboard.
  box(84, 109, 170, 26, black);
  box(126, 122, 89, 13, shadow);
  for (const x of [89, 219]) {
    frame(x, 109, 33, 31, shadow);
    for (let i = 0; i < 3; i++) {
      frame(x + 2, 110 + i * 10, 29, 8, plum);
      box(x + 12, 113 + i * 10, 8, 2, peach);
    }
  }
  for (let x = 127; x < 220; x++) dot(x, 112 + sin((x - 125) * 0.036) * 15, black);
  plank(82, 104, 177);
  box(83, 110, 176, 2, ink);
  frame(114, 77, 47, 25, "#b68981");
  box(114, 78, 46, 21, peach);
  box(114, 77, 46, 1, ivory);
  frame(117, 79, 41, 18, plum);
  box(119, 80, 37, 16, "#0c2630");
  for (let i = 0; i < 5; i++) {
    const x = 122 + (i % 3) * 2;
    box(x, 82 + 2 * i, 7 + rnd() * 9, 1, i % 3 ? teal : coral);
    box(x + 17, 82 + 2 * i, rnd() * 7, 1, peach);
  }
  box(124, 102, 25, 2, shadow);
  dot(157, 99, mint);
  glow(138, 88, 28, "#51efd12c");
  frame(166, 81, 15, 22, peach);
  box(168, 84, 11, 3, shadow);
  box(169, 85, 7, 1, black);
  for (let i = 0; i < 5; i++) box(169, 91 + 2 * i, 9, 1, plum);
  box(176, 89, 2, 1, mint);
  frame(119, 101, 33, 4, "#bd8781");
  for (let i = 0; i < 10; i++) box(120 + 3 * i, 102, 2, 2, ivory);
  box(156, 102, 4, 2, ivory);
  books(227, 104, 5);
  // Reading light and a mug.
  line(98, 101, 90, 85, black);
  line(90, 85, 100, 75, black);
  line(99, 101, 91, 85, peach);
  line(91, 85, 101, 75, peach);
  box(92, 102, 14, 2, wine);
  oval(104, 78, 7, 5, cherry);
  box(96, 79, 16, 3, coral);
  box(98, 82, 12, 1, ivory);
  glow(105, 85, 28, "#ffae5088");
  frame(202, 96, 3, 5, shadow, cherry);
  frame(193, 94, 9, 9, cherry);
  box(193, 94, 9, 2, ivory);
  box(195, 97, 2, 5, coral);
  // Handheld console and controller.
  frame(8, 112, 65, 27, shadow);
  plank(6, 111, 70);
  frame(19, 90, 40, 23, blue);
  frame(22, 92, 34, 18, peach);
  box(24, 93, 30, 15, ink);
  for (let i = 0; i < 9; i++) box(26 + i * 3, 105 - (i % 3), 3, 2, green);
  box(36, 99, 5, 5, coral);
  dot(37, 100, ink);
  dot(39, 100, ink);
  box(46, 96, 3, 3, gold);
  for (let i = 0; i < 29; i++) dot(30 - i * 0.64, 115 + i * 0.86 + sin(i * 0.25) * 3, black);
  frame(20, 121, 41, 13, blue);
  box(20, 121, 41, 9, "#b49aa1");
  box(21, 120, 39, 2, ivory);
  box(26, 122, 3, 9, black);
  box(23, 125, 9, 3, black);
  oval(50, 127, 2, 2, wine);
  oval(56, 125, 2, 2, cherry);
  box(37, 128, 3, 1, ink);
  box(42, 128, 3, 1, ink);
  // Vinyl cabinet.
  frame(267, 95, 80, 43, plum);
  frame(270, 108, 73, 27, ink);
  for (let i = 0; i < 21; i++) {
    const h = r(15 + rnd() * 9);
    box(272 + i * 2, 134 - h, 1, h, palette[i % 8]);
  }
  for (let i = 0; i < 2; i++) {
    frame(317, 110 + i * 13, 25, 11, plum);
    box(325, 114 + i * 13, 9, 2, peach);
  }
  plank(263, 99, 88);
  for (const x of [267, 334]) {
    frame(x, 78, 12, 20, wine);
    oval(x + 6, 84, 3, 3, black);
    oval(x + 6, 92, 5, 5, black);
    oval(x + 6, 92, 3, 3, plum);
    dot(x + 6, 92, gold);
  }
  frame(284, 85, 45, 13, cherry);
  box(285, 86, 43, 7, peach);
  box(300, 95, 14, 2, ink);
  box(322, 95, 4, 1, sun);
  oval(303, 86, 17, 6, black);
  oval(303, 86, 13, 4, indigo);
  oval(303, 86, 11, 3, ink);
  oval(303, 86, 5, 2, coral);
  dot(303, 86, ivory);
  line(326, 82, 315, 89, ivory);
  box(323, 81, 5, 2, black);
  // The cat's basket.
  oval(220, 146, 26, 6, ink);
  oval(220, 143, 24, 7, cherry);
  oval(220, 141, 23, 6, peach);
  oval(220, 140, 21, 5, wine);
  // String lights and edge framing.
  for (let x = 5; x < 355; x++) {
    const v = 6 + r(11 * Math.abs(sin(x * 0.0225)));
    dot(x, v, black);
    if (x % 17 === 0) {
      box(x - 1, v, 3, 3, shadow);
      box(x - 1, v + 3, 3, 2, gold);
      glow(x, v + 4, 8, "#ffaf6166");
    }
  }
  foliage(344, 12, 19);
  foliage(352, 10, 32);
  foliage(80, 10, 16);
  for (const x of [1, 346]) {
    box(x, 144, 15, 22, ink);
    for (let i = 0; i < 16; i++) {
      const d = r(rnd() * 28) - 13,
        j = r(rnd() * 25);
      line(x + 7, 147, x + 7 + d, 134 - j, green);
      oval(x + 7 + d, 134 - j, 4, 2, i % 2 ? blue : teal);
    }
  }
  for (let x = 0; x < 360; x += 2) {
    box(x, 164, 2, 2, black);
  }
  const front = pens(display);
  const screening = projected && finale(mask);
  const sleep = hour < 5 && phase === "night";
  return (t: number) => {
    display.drawImage(base, 0, 0);
    if (!screening) {
      drawCat(front, 219, 142, { time: t, sleep });
      if (found(mask, 0)) {
        const x = sleep ? 213 : 219;
        const y = sleep ? 139 : 133;
        front.box(x - 1, y, 3, 2, gold);
        front.dot(x, y, ivory);
      }
    }
    front.box(124, 92, 3, 1, t % 1.6 < 0.95 ? mint : green);
    front.box(119, 80 + (r(t * 5) % 16), 37, 1, "#aaffff26");
    for (let j = 0; j < 3; j++) {
      const i = r((t * 4 + 4 * j) % 12);
      front.box(197 + 2 * sin(i * 0.6), 92 - i, 2, 1, "#fff4c579");
    }
    const angle = playing ? t * 2 : 0;
    front.box(303 + Math.cos(angle) * 10, 86 + sin(angle) * 3, 3, 1, playing ? mint : peach);
    for (let j = 0; j < 15; j++)
      front.dot(131 + ((j * 11) % 114) + sin(j + t), 72 - ((j * 7 + t * 2) % 54), sun + "ad");
    if (mask) decorate(front, mask, t, screening);
    if (proof) {
      front.box(0, 0, 360, 166, "#0b718634");
      front.box(26, 96, 3, 3, mint);
    }
  };
}
