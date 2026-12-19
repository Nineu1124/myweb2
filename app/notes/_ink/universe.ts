import type { Illustrator } from "./Canvas";
import type { Pen } from "../../_lib/art";
import {
  cloud,
  cream,
  crescent,
  cross,
  gold,
  hills,
  ink,
  mint,
  noise,
  plate,
  red,
  ripples,
  sparks,
  spruce,
  stars,
  wash,
} from "./paper";

function globe(p: Pen, x: number, y: number, r: number, colors: string[], ring = false) {
  const { box, dot, oval, glow } = p;
  function arc(start: number) {
    for (let i = 0; i < 145; i++) {
      const a = start + (Math.PI * i) / 144;
      const u = Math.cos(a) * r * 1.78,
        v = Math.sin(a) * r * 0.38 - u * 0.32;
      box(x + u, y + v, 2, 2, gold);
      dot(x + u, y + v - 1, cream);
      dot(x + u * 1.1, y + v * 1.1, red);
    }
  }
  glow(x, y, r * 1.6, colors[2] + "88");
  if (ring) arc(Math.PI);
  oval(x, y, r, r, colors[0]);
  for (let j = 1 - r; j < r; j++) {
    const d = Math.floor(Math.sqrt(r * r - j * j));
    const end = Math.round(d * 0.66 - j * 0.32);
    for (let i = -d; i <= d; i++) {
      const a = Math.round(j + i * 0.2 + Math.sin(i * 0.28 + j * 0.1) * 0.9);
      const band = (a + r * 2) % 11;
      const lit = band < 2 ? 3 : band < 6 ? 2 : 1;
      if (i > end + ((i + j) % 2)) continue;
      const stripe = i < 1 - d ? 3 : i > end - 3 ? 1 : lit;
      dot(x + i, y + j, colors[stripe]);
    }
  }
  if (ring) arc(0);
}
function before(p: Pen) {
  const { dot, glow } = p;
  wash(p, ["#0c1333", "#332355", "#121431"]);
  glow(56, 43, 60, "#b948905c");
  const rand = noise(509);
  for (let i = 0; i < 1200; i++) {
    const x = rand(192);
    const y = 84 - x * 0.4 + (rand(34) + rand(36) - 36);
    dot(x, y, i % 7 ? "#cf7bb73b" : "#a394dac4");
  }
  stars(p, 192, 96, 196);
  for (const r of [66, 89]) {
    for (let i = 0; i < 400; i++) {
      const a = (i * Math.PI) / 199;
      const x = r * Math.cos(a);
      dot(95 + x, 48 + r * 0.46 * Math.sin(a) - x * 0.24, "#c7a3d256");
    }
  }
  globe(p, 143, 37, 16, ["#322850", "#98485e", "#ed8061", "#ffe28c"]);
  globe(p, 109, 76, 10, ["#2a1651", "#534bac", "#8c78ec", "#e6c4f8"]);
  globe(p, 79, 17, 8, ["#1f2b67", "#28649d", "#4fbfcb", mint]);
  globe(p, 44, 51, 22, ["#412557", "#984679", "#fc786d", "#ffd389"], true);
  cross(p, 23, 19, 2);
  cross(p, 60, 77, 2);
}
function after(p: Pen) {
  const { line, box, oval, dot, glow } = p;
  wash(p, ["#101531", "#275288", "#66a6b4", "#ffc485"], 74);
  stars(p, 192, 39, 92);
  crescent(p, 134, 26, 17);
  for (const [x, y, w] of [
    [0, 22, 58],
    [63, 45, 57],
    [95, 37, 54],
    [150, 25, 48],
    [17, 35, 42],
  ])
    cloud(p, x, y, w, "#c4efec80");
  hills(p, 192, 57, 14, ["#5e869d", "#36567d", "#1b3656"], 45);
  box(0, 73, 192, 23, "#37567a");
  ripples(p, 73, 100, "#191b49a0");
  for (let i = 0; i < 17; i++) box(129 + Math.sin(i * 2) * 7, 73 + i, (i % 5) + 3, 1, "#ffc782bf");
  const rand = noise(90);
  for (let x = 0; x < 192; x++) {
    const y = Math.round(96 - 32 * Math.pow(Math.abs(x - 96) / 96, 1.8) + Math.sin(x * 0.18) * 1.4);
    box(x, y, 1, 96 - y, ink);
    if (x % 3 === 2 && Math.abs(x - 96) > 44) spruce(p, x, y + 2, 5 + rand(9), ink);
  }
  // The observatory includes a foot of rock all the way to the foreshore.
  box(150, 67, 35, 29, ink);
  box(140, 78, 13, 18, ink);
  oval(164, 66, 13, 12, ink);
  for (let y = 0; y < 12; y++) {
    const d = Math.floor(Math.sqrt(144 - y * y));
    box(164 - d, 66 - y, d, 1, y > 8 ? gold : "#487a91");
    dot(163 - d, 66 - y, cream);
  }
  for (let x = 155; x < 175; x += 4) box(x, 58, 1, 9, ink);
  for (let y = 59; y < 67; y += 3) box(152, y, 19, 1, ink);
  box(147, 67, 33, 2, "#628999");
  box(147, 67, 18, 1, cream);
  for (let x = 151; x < 177; x += 4) box(x, 72, 2, 3, x % 3 ? gold : mint);
  box(143, 80, 5, 2, gold);
  box(181, 44, 1, 26, ink);
  line(181, 49, 178, 67, ink);
  glow(181, 44, 7, "#ff6858ab");
}

export const universe: Illustrator<number> = (p, cover) => {
  const left = plate(before),
    right = plate(after);
  const { g, box, line } = p;
  return (value, t, k, previous) => {
    const position = value + (previous - value) * (1 - k) ** 2;
    const x = Math.round((192 * position) / 100);
    g.drawImage(right, 0, 0);
    sparks(p, t, [
      [17, 13],
      [63, 27],
      [160, 37],
      [110, 15],
      [184, 13],
    ]);
    box(180, 43, 3, 2, Math.floor(t * 2) % 3 === 2 ? red : cream);
    for (let i = 0; i < 6; i++)
      box(97 + ((i * 7 + t * 5) % 41), 75 + ((i * 3) % 11), 3, 1, "#abebdfaa");
    if (x > 0) {
      g.save();
      g.beginPath();
      g.rect(0, 0, x, 96);
      g.clip();
      g.drawImage(left, 0, 0);
      sparks(p, t, [
        [13, 49],
        [39, 13],
        [75, 62],
        [16, 82],
        [105, 24],
        [133, 63],
        [175, 60],
      ]);
      const comet = (t * 29 + 7) % 141;
      for (let i = 0; i < 11; i++)
        box(92 - comet + i, 25 + comet * 0.77 - i * 0.77, 1, 1, i === 0 ? cream : "#ffd39380");
      g.restore();
    }
    if (!cover && (x === 0 || x === 192)) {
      const direction = x === 0 ? 1 : -1;
      box(x === 0 ? 0 : 184, 42, 8, 13, ink);
      line(x + direction * 3, 45, x + direction * 6, 48, cream);
      line(x + direction * 6, 48, x + direction * 3, 51, cream);
    }
    if (x > 0 && x < 192) {
      box(x - 1, 0, 3, 96, ink + "70");
      box(x, 0, 1, 96, cream);
      if (cover) {
        for (const y of [4, 87]) box(x - 1, y, 3, 5, cream);
      } else {
        box(x - 6, 42, 13, 13, ink);
        box(x - 5, 41, 11, 15, ink);
        for (const dir of [-1, 1]) {
          line(x + dir * 2, 46, x + dir * 4, 48, cream);
          line(x + dir * 4, 48, x + dir * 2, 50, cream);
        }
        box(x, 45, 1, 7, red);
      }
    }
  };
};
