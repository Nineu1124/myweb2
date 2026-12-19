import type { Illustrator } from "./Canvas";
import type { Pen } from "../../_lib/art";
import { cream, cross, gold, ink, mint, noise, plate, red, sparks, stars, wash } from "./paper";

export const cardNames = ["炉火", "弦月", "萤灯"];
export const hands = [
  [
    "回合开始时，自己获得 4 点格挡。",
    "回合结束时，自己获得 4 点格挡。",
    "回合开始时，自己获得 4 点格挡。",
  ],
  ["抽 1 张牌，再弃 1 张牌。", "抽 1 张牌，再弃 1 张牌。", "弃 1 张牌，再抽 1 张牌。"],
  ["为全队恢复 2 点生命。", "为自己恢复 2 点生命。", "为自己恢复 2 点生命。"],
];
export const differences = [
  "看清是回合开始，还是回合结束。",
  "先抽还是先弃？空手的时候，顺序尤其要紧。",
  "恢复量一样，看看谁能吃到这口治疗。",
];
export type Deal = { faceUp: number[]; round: number };
export const firstDeal: Deal = { faceUp: [], round: 0 };

export function isPair({ faceUp, round }: Deal) {
  const [left, right] = faceUp;
  return faceUp.length === 2 && hands[round][left] === hands[round][right];
}
const icons = [
  [
    "........r........",
    ".......rr........",
    "......rprr.......",
    ".....rppprr......",
    ".....rppppr..r...",
    "....rpggpprr.rr..",
    "..r.rpggppprrpr..",
    "..rrppgggpprpprr.",
    ".rrppgggggpppprr.",
    ".rppgggwgggpggpr.",
    "rrppggwwggggggprr",
    "rppggwwwwgggggprr",
    "rppggwwwwwgggpppr",
    ".rppggwwwggggppr.",
    ".rrppggwgggppprr.",
    "...rrppgggpprr...",
    ".....rrrrrrr.....",
  ],
  [
    ".......wwwww.....",
    ".....wwwww.......",
    "...wwwww......g..",
    "..wwwww......gwg.",
    "..wwww........g..",
    ".wwwww...........",
    ".wwgww......m....",
    ".wggww......m....",
    ".ggggww...mmwmm..",
    ".ggpggww....m....",
    ".ggggggww...m....",
    "..ggggggwww.....w",
    "..ggppggggwwwwwwg",
    "...gggpggggggggg.",
    "....pgggggggggg..",
    "......ppggggp....",
    "........ppp......",
  ],
  [
    ".......ggg.......",
    "......g...g......",
    "......g...g......",
    "......ggwgg......",
    "....ggwwwwwgg....",
    "..ggggggggggggg..",
    "...bgggggggggb...",
    "...g.mmmwmmm.g...",
    "...g.mmwwwmm.g...",
    "...g.mwwwwwm.g...",
    "...g.mmwwwmm.g...",
    "...g.mmmwmmm.g...",
    "...bgggggggggb...",
    "..ggggggggggggg..",
    "....ggwwwwwgg....",
    ".......gpg.......",
    "........g........",
  ],
];
function ornament(p: Pen, color: string) {
  const { box, dot, line } = p;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      line(i * 20, j * 26, i * 15, j * 31, color);
      line(i * 20, j * 21, i * 10, j * 31, color);
      box(i * 17 - 1, j * 28 - 1, 3, 3, color);
      dot(i * 17, j * 28, cream);
      line(0, j * 23, i * 12, j * 15, color);
      line(i * 12, j * 15, i * 16, j * 4, color);
      line(i * 16, j * 4, i * 16, 0, color);
    }
  for (const y of [-26, 26]) {
    box(-7, y, 15, 1, color);
    box(-2, y - 2, 5, 5, color);
    box(-1, y - 1, 3, 3, ink);
    dot(0, y, cream);
  }
}

function card(p: Pen, i: number, up: boolean) {
  const { g, glow, box, oval, line, sprite } = p;
  const tint = [red, "#ae9cff", mint][i];
  const edge = up ? cream : gold;
  g.translate(24, 36);
  box(-24, -33, 48, 66, ink);
  box(-21, -36, 42, 72, ink);
  box(-23, -32, 46, 64, edge);
  box(-20, -35, 40, 70, edge);
  box(-22, -31, 44, 62, ink);
  box(-19, -34, 38, 68, ink);
  box(-20, -31, 41, 63, up ? "#482d48" : ["#51203d", "#2d275a", "#153843"][i]);
  ornament(p, up ? gold : tint);
  if (!up) {
    glow(0, 0, 23, tint + "99");
    sprite(
      -17,
      -16,
      icons[i],
      { g: gold, p: "#ff8352", r: "#ff5152", w: cream, b: "#8f5754", m: mint },
      2,
    );
    for (const [x, y] of [
      [12, -13],
      [-12, -10],
      [-10, 12],
    ])
      cross(p, x, y, 1, cream);
  } else {
    glow(0, 0, 23, "#ffb36670");
    oval(0, 0, 14, 14, gold);
    oval(0, 0, 13, 13, ink);
    oval(0, 0, 11, 11, tint);
    for (const d of [-1, 1]) {
      line(0, d * 10, -7, 0, ink);
      line(0, d * 10, 7, 0, ink);
    }
    cross(p, 0, 0, 5, cream);
    box(-3, 0, 7, 1, cream);
  }
}

export const cards: Illustrator<Deal> = (p, cover) => {
  const { g, glow, box } = p;
  const base = plate((q) => {
    wash(q, ["#201333", "#5b2f56", "#282043"]);
    stars(q, 192, 96, 186);
    const rand = noise(26);
    for (let i = 0; i < 84; i++) q.dot(rand(192), rand(94), gold);
    for (let i = 0; i < 200; i++) {
      const a = i * 0.0314;
      q.dot(96 + Math.cos(a) * 98, 65 + Math.sin(a) * 27, gold);
    }
  });
  const deck = Array.from({ length: 6 }, (_, i) => plate((q) => card(q, i % 3, i >= 3), 48, 72));
  return (s, t, k, old) => {
    g.drawImage(base, 0, 0);
    const matched = isPair(s);
    for (let i = 0; i < 3; i++) {
      const x = 38 + i * 58;
      const prev = old.faceUp.includes(i),
        open = s.faceUp.includes(i);
      const flip = prev !== open;
      const scale = flip ? Math.abs(Math.cos(Math.PI * k)) : 1;
      const w = 2 * Math.max(1, Math.round(scale * 24));
      const y =
        (cover && i === 1 ? 42 : 50) + Math.round(1.65 * Math.sin(t * 2 + i)) - (open ? 4 : 0);
      glow(x, y, 42, open ? "#ffd69894" : "#ff746a30");
      g.drawImage(deck[i + ((flip && k < 0.5 ? prev : open) ? 3 : 0)], x - w / 2, y - 36, w, 72);
      if (matched && open && k >= 0.5) {
        // A travelling glint follows the gilt edge of the two matching cards.
        const d = Math.floor((t * 31 + i * 25) % 216);
        const dx = d < 44 ? d - 22 : d < 108 ? 22 : d < 152 ? 130 - d : -22;
        const dy = d < 44 ? -32 : d < 108 ? d - 76 : d < 152 ? 32 : 184 - d;
        cross(p, x + dx, y + dy, 3, cream);
        p.sprite(
          x - 4,
          y - 4,
          [
            ".......gg",
            "......gg.",
            ".....gg..",
            "g...gg...",
            "gg.gg....",
            ".ggg.....",
            "..g......",
          ],
          { g: ink },
        );
      }
      if (w < 8) box(x - 1, y - 33, 2, 66, cream);
      if (open && k < 1)
        for (const dir of [-1, 1]) cross(p, x + dir * 24 * k, y - 27 * k, 2, cream);
    }
    sparks(
      p,
      t,
      [
        [8, 36],
        [66, 12],
        [128, 28],
        [184, 68],
        [128, 89],
        [7, 78],
        [69, 72],
      ],
      gold,
    );
  };
};
