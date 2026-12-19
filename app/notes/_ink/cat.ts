import type { Illustrator } from "./Canvas";
import type { Pen } from "../../_lib/art";
import { catColors, catHead, closeEyes, drawCat } from "../../_lib/cat";
import {
  cloud,
  cream,
  cross,
  gold,
  ink,
  mint,
  noise,
  plate,
  red,
  sparks,
  stars,
  wash,
} from "./paper";

function rooftops(p: Pen) {
  const { box, dot, line, glow, oval } = p;
  wash(p, ["#553962", "#c75870", "#ff9867", "#ffd187"], 72);
  stars(p, 192, 30, 48);
  glow(48, 47, 43, "#ffb255db");
  oval(48, 47, 21, 21, "#ffeca4");
  for (let j = 0; j < 9; j++) box(27, 47 + j * 2, 42, 1, "#ffd57390");
  for (const [x, y, w] of [
    [-11, 22, 48],
    [39, 13, 20],
    [105, 30, 48],
    [145, 18, 51],
    [17, 42, 40],
    [34, 52, 53],
  ])
    cloud(p, x, y, w, "#fee19eaf");
  const rand = noise(809);
  for (let layer = 0; layer < 3; layer++) {
    let x = 0;
    while (x < 192) {
      const y = 48 + layer * 15 + rand(19),
        w = 7 + rand(14);
      const c = ["#b85763", "#61304e", "#271e3a"][layer];
      box(x, y, w, 96 - y, c);
      box(x + 1, y, 1, 96 - y, "#fbb46f80");
      if (rand(2)) box(x + 3, y - 3, 4, 4, c);
      for (let i = x + 3; i < x + w - 2; i += 4)
        for (let j = y + 4; j < 96; j += 5)
          if (rand(5) > 1) box(i, j, 2, 2, rand(3) ? "#ffc37f98" : cream);
      x += w - 1;
    }
  }
  for (const [x, h] of [
    [12, 34],
    [164, 29],
  ]) {
    box(x, h, 3, 95, ink);
    for (const y of [h + 4, h + 11]) {
      box(x - 6, y, 16, 2, ink);
      box(x - 5, y - 2, 2, 4, ink);
      box(x + 7, y - 2, 2, 4, ink);
      dot(x - 5, y - 2, cream);
      dot(x + 8, y - 2, red);
    }
    for (let i = 0; i < 96; i++) {
      const a = x === 12 ? 1 : -1;
      const y = h + 4 + i * 0.93 - i * i * 0.004;
      dot(x + i * a, y, ink);
      dot(x + i * a, y + 8, ink);
      dot(x - i * a, h + 4 + i * 0.64, ink);
    }
  }
  for (let i = 0; i < 192; i++) {
    const d = Math.abs(i - 96);
    box(i, 81 + Math.sin(d * 0.022) * 19, 1, 2, ink);
  }
  box(89, 78, 14, 18, ink);
  box(66, 81, 60, 5, ink);
  line(67, 81, 125, 81, "#fb9b6a");
  box(89, 86, 2, 10, "#875062");
  box(77, 87, 39, 2, ink);
  cross(p, 143, 13, 2);
}

export type CatStudy = { version: number; pet: boolean; grid: boolean };
export const sitting: CatStudy = { version: 2, pet: false, grid: false };

function sketch(p: Pen, version: number, pet: boolean, time: number) {
  const { g, box, sprite } = p;
  const c = catColors["#"];
  g.save();
  g.translate(96, 81);
  g.scale(3, 3);
  if (version === 0) {
    if (pet) g.translate(0, -2);
    box(-6, -10, 11, 10, c);
    box(-8, -18, 16, 9, c);
    box(-8, -21, 3, 4, c);
    box(5, -21, 3, 4, c);
    box(-5, -15, 3, pet ? 1 : 2, gold);
    box(2, -15, 3, pet ? 1 : 2, gold);
    box(-10, -2, 6, 2, c);
    box(-11, -5, 2, 5, c);
  } else {
    for (let i = 0; i <= 8; i++)
      box(-5 - i, -3 - i * i * 0.1 + Math.sin(time * 3 - i * 0.2), 2, 2, c);
    box(-5, -11, 10, 11, c);
    box(-6, -4, 12, 4, c);
    box(-4, -1, 3, 1, catColors.b);
    box(1, -1, 3, 1, catColors.b);
    const top = pet ? -24 : -23;
    sprite(-8, top, catHead, catColors);
    if (pet || time % 4 > 3.72) closeEyes(p, -8, top, pet);
  }
  g.restore();
}

export const cat: Illustrator<CatStudy> = (p, cover) => {
  const base = plate(rooftops);
  const { g, box, line } = p;
  function pose(state: CatStudy, t: number) {
    if (state.version === 2) drawCat(p, 96, 81, { scale: 3, time: t, pet: state.pet });
    else sketch(p, state.version, state.pet, t);
  }
  return (s, t, k, old) => {
    g.drawImage(base, 0, 0);
    sparks(
      p,
      t,
      [
        [29, 16],
        [62, 19],
        [135, 29],
        [155, 8],
        [182, 13],
      ],
      cream,
    );
    const flight = (t * 6 + 3) % 260;
    for (let i = 0; i < 3; i++) {
      const x = flight - i * 7,
        y = 34 + Math.sin(t + i) * 2 - i * 4;
      const up = Math.round(Math.sin(t * 6 - i) * 2);
      line(x - 3, y + up, x, y, ink);
      line(x, y, x + 3, y + up, ink);
    }
    if (s.version !== old.version && k < 1) {
      const cut = Math.round(96 * k);
      for (const [frame, y, h] of [
        [s, 0, cut],
        [old, cut, 96 - cut],
      ] as const) {
        g.save();
        g.beginPath();
        g.rect(0, y, 192, h);
        g.clip();
        pose(frame, t);
        g.restore();
      }
      box(43, cut, 106, 1, cream);
    } else pose(s, t);
    if (s.pet && old.pet !== s.pet && k < 1) {
      for (const i of [-1, 1])
        cross(p, 96 + i * (27 + k * 8), 29 - k * 10, 1 + Math.round(2 * (1 - k)), cream);
    }
    if (!cover && s.grid) {
      for (let i = 0; i < 96; i += 3) box(48, i, 96, 1, "#ffeed737");
      for (let i = 48; i < 145; i += 3) box(i, 0, 1, 96, "#ffeed737");
      box(42, 81, 108, 1, mint);
      for (const x of [45, 147]) {
        box(x - 1, 78, 3, 7, ink);
        box(x, 79, 1, 5, mint);
      }
    }
  };
};
