import type { Pen } from "./art";

export const catColors: Record<string, string> = {
  "#": "#141121",
  v: "#4a3452",
  b: "#b47c89",
  w: "#ffe8b9",
  g: "#ffc36b",
  p: "#ff9385",
  r: "#f55c60",
};

// A 16px portrait of the cat on the wire. Leave the ears transparent around
// the outer rim so the silhouette also reads on a light browser tab.
export const catPortrait = [
  "..ww........ww..",
  ".w##w......w##w.",
  ".w#p#w....w#p#w.",
  ".w#rp#wwww#pr#w.",
  ".w#v#######vv#w.",
  "wv############vw",
  "w####ww###ww###w",
  "w####gg###gg###w",
  "w####gg###gg###w",
  "wv######p######w",
  ".w############w.",
  "..wvv######vvw..",
  "...wrrrrrrrrw...",
  "..wrppprrrrr#w..",
  ".wrr#w#######w..",
  "..ww..wwwwwww...",
];

export const catHead = catPortrait.slice(0, 12);
export const catBadge = catPortrait.slice(0, 14);
// Eight scan lines for the second pole and the prints pinned in the attic.
export const tinyCat = [
  "#.....#",
  "#p###p#",
  "#######",
  "#g###g#",
  ".##p##.",
  ".rrrrr.",
  "..###..",
  ".#####.",
];

// Keep the icon's face at its native resolution. In the landscape the outer
// rim picks up softer light, while both highlights in the eyes stay cream.
const face = catHead.map((row, y) =>
  y === 6 ? row.replace(/^w|w$/g, "b") : row.replaceAll("w", "b"),
);
const seated = [
  "...v########v...",
  "...v########v...",
  "....v######v....",
  "....v######v....",
  "....v######v....",
  "...v########v...",
  "...v########v...",
  "..v###v##v###v..",
  "..v###v##v###v..",
  "..vv##v##v##vv..",
  "....bbb..bbb....",
];
const scarf = [
  "...vrrrrrrrrv...",
  "..rrppprrrrr#...",
  ".rrv............",
  ".pv.............",
];
const heart = [".rr.rr.", "rprrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];

export function closeEyes({ box }: Pen, x: number, y: number, happy = false) {
  for (const col of [x + 5, x + 10]) {
    box(col, y + 6, 2, 3, catColors["#"]);
    if (happy) {
      box(col, y + 6, 2, 1, catColors.w);
      box(col - 1, y + 7, 1, 1, catColors.g);
      box(col + 2, y + 7, 1, 1, catColors.g);
    } else {
      box(col, y + 8, 2, 1, catColors.g);
    }
  }
}

type CatPose = { time?: number; scale?: number; pet?: boolean; sleep?: boolean };

// Anchor by the paws so a pat, a blink or a different print size never moves
// the cat off its ledge. The tail moves from the hip, behind the body.
export function drawCat(
  p: Pen,
  x: number,
  floor: number,
  { time = 0, scale = 1, pet = false, sleep = false }: CatPose = {},
) {
  const { g, box, dot, oval, sprite } = p;
  const ink = catColors["#"];
  g.save();
  g.translate(x, floor);
  g.scale(scale, scale);
  if (sleep) {
    oval(-4, -6, 10, 5, catColors.v);
    oval(-4, -6, 9, 4, ink);
    box(-8, -2, 15, 2, ink);
    box(-4, -9, 3, 7, catColors.r);
    box(-7, -6, 4, 2, catColors.r);
    box(-5, -6, 2, 1, catColors.p);
    sprite(-2, -13, face, catColors);
    closeEyes(p, -2, -13);
    box(-11, -3, 10, 3, ink);
    box(-12, -2, 9, 1, catColors.v);
    box(-4, -2 + Math.sin(time * 2), 2, 1, catColors.b);
    box(3, -1, 3, 1, catColors.b);
    box(8, -1, 3, 1, catColors.b);
  } else {
    for (let i = 0; i <= 10; i++) {
      const y = -4 - i * i * 0.06 + Math.sin(time * 2.8 - i * 0.19) * i * 0.2;
      box(-4 - i, y, 2, 3, ink);
      dot(-4 - i, y, i > 8 ? catColors.b : catColors.v);
    }
    sprite(-8, -11, seated, catColors);
    const top = -23 - Number(pet);
    sprite(-8, top, face, catColors);
    sprite(-8, top + 12, scarf, catColors);
    if (pet || time % 4 > 3.72) closeEyes(p, -8, top, pet);
    if (pet) sprite(9, -25, heart, catColors);
  }
  g.restore();
}
