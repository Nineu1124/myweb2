import { postcard, type Pen } from "./art";
import { catBadge, catColors, drawCat, tinyCat } from "./cat";
import { found } from "./memories";

const dark = "#120f20",
  plum = "#58354e",
  red = "#ff7767",
  gold = "#ffc076",
  paper = "#ffefc2",
  ice = "#9bf6db",
  sea = "#43788c";
// All nine silhouettes fit the same 17 × 14 wooden shelf slots.
export function charm(p: Pen, x: number, y: number, id: number, t = 0) {
  const { box, oval, dot, line, g } = p;
  g.save();
  g.translate(x, y);
  const pulse = Math.floor(t * 3) % 2;
  if (id === 0) {
    p.sprite(0, 0, catBadge, catColors);
  } else if (id === 1) {
    oval(8, 7, 6, 6, gold);
    oval(10, 5, 5, 5, dark);
    box(8, 7, 5, 1, paper);
    box(10, 5, 1, 5, paper);
    dot(10, 7, red);
  } else if (id === 2) {
    for (const x of [0, 9]) {
      box(x, 4, 8, 8, red);
      box(x + 1, 3, 6, 1, paper);
      box(x + 1, 5, 6, 5, plum);
      box(x, 11, 8, 2, gold);
      box(x + 1, 13, 1, 1, dark);
      box(x + 6, 13, 1, 1, dark);
    }
    box(12, 7, 2, 2, paper);
  } else if (id === 3) {
    box(2, 6, 11, 6, sea);
    box(12, 8, 5, 3, ice);
    box(15, 7, 2, 5, paper);
    for (const a of [4, 11]) {
      oval(a, 4, 3, 3, gold);
      dot(a, 4, dark);
      for (const sign of [-1, 1]) dot(a + (pulse ? sign : 0), 4 + (pulse ? 0 : sign), plum);
      box(a, 12, 2, 2, plum);
    }
    box(4, 8, 5, 2, red);
  } else if (id === 4) {
    box(0, 12, 17, 2, sea);
    for (const a of [2, 11]) {
      box(a, 4, 4, 8, sea);
      box(a, 4, 1, 7, ice);
      box(a - 1, 3, 6, 2, paper);
      box(a + 1, 1, 2, 2, gold);
    }
    box(5, 7, 7, 1, ice);
    box(7, 4 - pulse, 3, 3, red);
    dot(8, 5 - pulse, paper);
  } else if (id === 5) {
    line(8, 2, 8, 5, paper);
    box(7, 0, 3, 3, red);
    box(0, 7, 17, 4, sea);
    box(2, 4, 13, 9, gold);
    box(3, 5, 11, 6, dark);
    box(5, 7, 2, 2 - pulse, ice);
    box(10, 7, 2, 2 - pulse, ice);
    box(6, 12, 5, 2, red);
  } else if (id === 6) {
    for (let i = 0; i < 9; i++)
      box(2 + (i % 3) * 5, Math.floor(i / 3) * 5, 4, 4, i === 8 ? red : paper);
  } else if (id === 7) {
    box(0, 3, 15, 8, red);
    box(13, 6, 4, 5, red);
    box(1, 2, 14, 1, paper);
    for (let i = 0; i < 3; i++) box(1 + 5 * i, 5, 4, 3, i === pulse ? ice : gold);
    box(0, 10, 17, 1, paper);
    oval(4, 12, 1, 1, sea);
    oval(13, 12, 1, 1, sea);
  } else {
    oval(8, 7, 7, 6, dark);
    oval(8, 7, 5, 5, sea);
    oval(8, 7, 4, 4, dark);
    oval(8, 7, 2, 2, red);
    dot(8, 7, paper);
    dot(5 + pulse, 4, paper);
    line(15, 1, 12, 8, paper);
  }
  g.restore();
}

// Prints for the album and the photograph pinned to the wall share a composition.
export function printPhoto(p: Pen, n: number, w: number, h: number) {
  if (n < 3) {
    postcard(p, 0, 0, w, h, (["night", "dusk", "dawn"] as const)[n], n);
    return;
  }
  const id = n - 3;
  const hasCat = id === 0 || id === 7 || id === 8;
  // The little print on the clothesline has only 17 × 15 pixels.
  const pinned = w === 17 && h === 15;
  if (id === 0 && pinned) {
    p.box(0, 0, w, h, plum);
    p.sprite(0, 0, catBadge, catColors);
    return;
  }
  const { g, box, dot, glow, line, oval } = p;
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  g.scale(w / 168, h / 64);
  postcard(
    p,
    0,
    0,
    168,
    64,
    (["dusk", "night", "night", "dusk", "dawn", "day", "night", "dusk", "dawn"] as const)[id],
    id === 7 ? 1 : 0,
  );
  box(0, 0, 168, 64, "#150d2455");
  if (id === 2 || id === 3) {
    for (let i = 0; i < 118; i++) box(8 + i, 28 - i * 0.19, 1, 2 + i * 0.39, "#ffdd993d");
    box(124, 6, 3, 47, paper);
    for (let j = 0; j < 2; j++)
      for (let x = -5; x < 170; x += 22) {
        box(x + j * 6, 47 + j * 10, 20, 14, j ? dark : plum);
        box(x + j * 6, 47 + j * 10, 18, 1, red);
      }
  } else if (id === 4) {
    for (let x = 0; x < 168; x += 13) {
      const y = 32 + Math.sin(x * 0.16) * 12;
      box(x, y, 10, 26, dark);
      box(x, y, 9, 2, ice);
    }
  } else if (id === 5) {
    for (let i = 0; i < 7; i++) {
      box(i * 25, 15, 21, 37, sea);
      box(i * 25 + 1, 16, 19, 35, dark);
      for (let j = 0; j < 6; j++) box(i * 25 + 4, 20 + j * 5, j % 2 ? 3 : 10, 1, j % 3 ? ice : red);
    }
  } else if (id === 8) {
    for (let i = 0; i < 40; i++)
      box(i * 5, 48 - Math.abs(Math.sin(i * 0.7)) * 20, 2, 25, i % 2 ? plum : sea);
  }
  if (id !== 2) {
    box(0, 51, 168, 14, dark);
    box(0, 51, 168, 1, gold);
  }
  glow(84, 33, 38, "#ffc98265");
  for (let j = 0; j < 25; j++) dot((j * 43) % 168, (j * 13) % 49, paper);
  if (hasCat && !pinned) drawCat(p, 125, 52, { time: 1, scale: 2, pet: id === 0 });
  if (id === 0) {
    oval(63, 51, 29, 2, plum);
    drawCat(p, 63, 52, { scale: 2, sleep: true });
  } else {
    g.save();
    g.translate(pinned && hasCat ? 21 : hasCat ? 39 : 58, 10);
    g.scale(3, 3);
    charm(p, 0, 0, id);
    g.restore();
  }
  if (id === 6) line(96, 20, 117, 13, red);
  g.restore();
  if (hasCat && pinned) p.sprite(9, 4, tinyCat, catColors);
}

export function decorate(p: Pen, mask: number, t: number, screening: boolean) {
  const { box, dot, line, glow, g, oval } = p;
  if (mask & 56) {
    box(266, 74, 77, 4, dark);
    box(266, 74, 77, 1, gold);
    box(267, 75, 75, 2, plum);
    for (let i = 0; i < 3; i++) if (found(mask, 3 + i)) charm(p, 272 + i * 24, 60, 3 + i, t);
  }
  if (found(mask, 0)) {
    const x = screening ? 188 : 199;
    box(x - 3, 135, 7, 5, red);
    box(x - 1, 134, 3, 7, gold);
    box(x - 4, 135, 9, 1, paper);
  }
  if (found(mask, 1)) {
    line(232, 10, 232, 20, dark);
    box(228, 20, 9, 11, plum);
    box(229, 21, 7, 9, gold);
    box(230, 22, 5, 7, t % 4 > 3.6 ? red : paper);
    glow(232, 26, 13, "#ffb95177");
    box(230, 25, 5, 1, plum);
    if (t % 4 < 3.6) box(232, 24, 1, 3, plum);
  }
  if (found(mask, 2)) {
    for (let i = 0; i < 34; i++) box(268 + i, 98 - i * 0.4, 1, 2 + i * 0.82, "#ffe6aa30");
    for (let i = 0; i < 8; i++) dot(279 + ((i * 9 + t * 4) % 20), 95 + Math.sin(i + t) * 4, paper);
    box(293, 76, 4, 7, plum);
    dot(294, 77, gold);
  }
  if (found(mask, 6)) {
    box(119, 80, 37, 16, "#102433");
    for (let i = 0; i < 9; i++)
      box(131 + (i % 3) * 5, 81 + Math.floor(i / 3) * 5, 4, 4, i === 8 ? red : ice);
    glow(143, 93, 8, "#ff797582");
  }
  if (found(mask, 7)) {
    g.save();
    g.beginPath();
    g.rect(155, 44, 86, 18);
    g.clip();
    const x = 197 - (Math.floor(t * 11) % 170);
    line(155, 59, 241, 59, dark);
    for (let j = 0; j < 3; j++) {
      const a = x + j * 17;
      box(a, 52, 16, 7, dark);
      box(a, 52, 16, 1, red);
      box(a, 57, 16, 1, red);
      for (let k = 0; k < 3; k++) box(a + 2 + k * 5, 54, 3, 2, gold);
    }
    for (const a of [174, 199, 225]) box(a, 49, 3, 11, "#271c32");
    g.restore();
  }
  if (found(mask, 8)) {
    for (let i = 0; i < 3; i++) {
      const h = (Math.floor(t * 5) + 5 * i) % 15,
        x = 286 + 10 * i + Math.sin(h / 3) * 2;
      oval(x, 93 - h, 1, 1, ice);
      box(x + 1, 88 - h, 1, 6, ice);
      dot(x + 2, 89 - h, gold);
    }
  }
  if (screening) {
    box(0, 0, 360, 166, "#090824a1");
    glow(220, 135, 77, "#ff956d4a");
    glow(180, 48, 98, "#5abfc840");
    for (let i = 0; i < 120; i++) {
      const x = (i * 47.82) % 360,
        y = (i * i * 5.18 + t * 1.7) % 166;
      dot(x, y, i % 3 ? "#95bcec89" : paper);
      if ((i + Math.floor(t * 2)) % 29 === 0) {
        line(x - 1, y, x + 1, y, paper);
        line(x, y - 1, x, y + 1, paper);
      }
    }
    const stars = [
      [92, 75],
      [115, 57],
      [143, 69],
      [169, 40],
      [198, 50],
      [227, 21],
      [242, 62],
      [276, 45],
      [292, 70],
    ];
    for (let i = 1; i < 9; i++)
      line(stars[i - 1][0], stars[i - 1][1], stars[i][0], stars[i][1], "#a1f1ff9c");
    stars.forEach(([x, y], i) => {
      glow(x, y, 12, i % 2 ? "#ffd08699" : "#57ffff77");
      const k = 2 + Math.round(Math.sin(t * 3 + i));
      box(x - k, y, 2 * k + 1, 1, paper);
      box(x, y - k, 1, 2 * k + 1, paper);
      dot(x, y, i === 8 ? red : ice);
    });
    const at = Math.floor(t * 9) % 120;
    if (at < 72) {
      const i = Math.floor(at / 9),
        a = stars[i],
        b = stars[i + 1],
        d = (at % 9) / 9;
      box(a[0] + (b[0] - a[0]) * d - 1, a[1] + (b[1] - a[1]) * d - 1, 3, 3, red);
    }
    drawCat(p, 231, 142, { time: t, pet: true });
    drawCat(p, 208, 142, { time: t + 2 });
  }
}
