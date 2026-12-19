import { pens, type Pen } from "../../_lib/art";
import { drawCat } from "../../_lib/cat";
import { sequence } from "../../_lib/motion";
import { ambientClock } from "../../_lib/ambient";
import {
  cloud,
  cream,
  crescent,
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

const w = 384;

function windowView(p: Pen, proof: boolean) {
  const { box, glow, dot, line, g } = p;
  wash(
    p,
    proof
      ? ["#111f42", "#206084", "#7dd2c2", "#ffbc86"]
      : ["#191744", "#4f437b", "#b46587", "#ffad79"],
    58,
    w,
  );
  stars(p, w, 44, 138);
  glow(226, 52, 75, "#ffaf6a43");
  crescent(p, 242, 18, 10);
  for (const [x, y, len] of [
    [151, 20, 42],
    [184, 33, 39],
    [226, 28, 31],
    [266, 14, 41],
    [305, 25, 42],
  ])
    cloud(p, x, y, len, proof ? "#b5f0e076" : "#fb99a77d");
  hills(
    p,
    w,
    45,
    9,
    proof ? ["#3d6283", "#284961", "#1c334e"] : ["#825180", "#4f3a6b", "#322953"],
    63,
  );
  box(0, 54, w, 18, proof ? "#327284" : "#694572");
  ripples(p, 54, 168, "#f5b39965", w);
  const rand = noise(216);
  for (let i = 0; i < 98; i++) {
    const x = 145 + rand(210),
      h = rand(6) + 1;
    box(x, 55 - h, rand(7) + 3, h, "#2d2548");
    if (i % 2) {
      box(x + 1, 54 - h / 2, 2, 1, gold);
      box(x + 1, 56 + rand(6), 2, 1, "#ffb87970");
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = 150 + rand(209);
    spruce(
      p,
      x,
      69,
      rand(14) + 6 + Math.max(0, Math.round((Math.abs(x - 241) - 42) / 3)),
      "#201d3a",
    );
  }
  // Glass reflections and weathered window frame.
  for (const x of [145, 192, 268, 343]) {
    for (let i = 0; i < 39; i++) {
      box(x + 8 + i, i * 1.5, 2, 3, "#ffd9db12");
      box(x + 12 + i, i * 1.5, 1, 2, "#fff1ce12");
    }
  }
  for (const x of [146, 191, 268, 346]) {
    box(x, 0, 5, 70, ink);
    box(x + 4, 0, 1, 70, "#8c5465");
    box(x - 1, 0, 1, 70, "#2e2743");
  }
  box(145, 0, 208, 3, ink);
  box(145, 3, 208, 1, "#93616c");
  box(129, 64, 235, 5, ink);
  box(129, 64, 235, 1, "#986272");
  box(0, 0, 146, 70, proof ? "#122534" : "#251d33");
  box(0, 0, 116, 70, "#110f1e");
  box(351, 0, 33, 70, "#302033");
  for (const x of [118, 135, 355, 376]) {
    box(x, 0, 3, 69, ink);
    box(x + 3, 0, 1, 69, "#593344");
  }
  // Shelves, postcards, map pins and the wire with hanging bulbs.
  for (const x of [109, 124, 359]) {
    box(x, 21 + (x % 10), 13, 17, "#181524");
    box(x + 1, 20 + (x % 10), 12, 16, x === 359 ? "#d99078" : "#81516a");
    box(x + 2, 21 + (x % 10), 10, 11, "#44314e");
    box(x + 5, 19 + (x % 10), 4, 2, gold);
    line(x + 2, 31 + (x % 10), x + 6, 26 + (x % 10), "#ce8473");
    line(x + 6, 26 + (x % 10), x + 10, 31 + (x % 10), "#ce8473");
  }
  for (let i = 0; i < 100; i++) {
    const y = 14 * Math.sin(i / 39 + 0.14) - 1;
    box(83 + i, y, 1, 1, ink);
    if (i % 19 === 12) {
      box(82 + i, y, 3, 3, ink);
      box(82 + i, y + 3, 3, 3, gold);
      dot(83 + i, y + 6, cream);
      glow(83 + i, y + 4, 8, "#ff975787");
    }
  }
  // Dim only the text side, leaving a clean silhouette behind the title.
  const fade = g.createLinearGradient(69, 0, 157, 0);
  fade.addColorStop(0, "#110f1e");
  fade.addColorStop(1, "#110f1e00");
  g.fillStyle = fade;
  g.fillRect(0, 0, 159, 68);
}

function stack({ box }: Pen, x: number, floor: number, colors: string[]) {
  colors.forEach((c, i) => {
    const y = floor - i * 6 - 6,
      left = x + ((i * 4) % 7),
      width = 24 + (i % 3) * 3;
    box(left - 1, y - 1, width + 2, 7, ink);
    box(left, y, width, 5, c);
    box(left + 1, y, width - 2, 1, "#ffda9777");
    box(left + 2, y + 1, 1, 4, gold);
    if (i % 2) box(left + 5, y + 1, width - 5, 3, "#efb77d");
    else box(left + 8, y + 2, 8, 1, gold);
  });
}

function lamp(p: Pen, lit: boolean) {
  const { box, line, oval, glow, dot } = p;
  // Counterbalanced arm with brass hinges.
  for (const [x, y, x2, y2] of [
    [329, 70, 348, 34],
    [333, 70, 352, 34],
    [350, 34, 309, 13],
    [348, 38, 307, 17],
  ]) {
    for (let j = -1; j <= 1; j++) line(x + j, y, x2 + j, y2, ink);
    line(x - 1, y, x2 - 1, y2, "#d26a55");
  }
  for (const [x, y] of [
    [350, 36],
    [308, 15],
    [330, 69],
  ]) {
    oval(x, y, 4, 4, ink);
    oval(x, y, 3, 3, "#b44543");
    box(x - 1, y - 1, 2, 2, gold);
  }
  oval(331, 74, 18, 3, ink);
  oval(331, 73, 16, 2, "#b44843");
  oval(330, 72, 13, 1, "#ec7251");
  box(317, 73, 5, 1, cream);
  // Splashes of lamplight on the desktop and the right page.
  if (lit) {
    for (let i = 0; i < 46; i++) {
      const a = 16 + i * 0.48;
      box(296 - a - i * 0.44, 30 + i, 2 * a, 1, "#ffc26924");
      if (i % 2 === 0) dot(296 - a - i * 0.44 - 2, 30 + i, "#ffd69677");
    }
    glow(285, 57, 57, "#ff9950b0");
    glow(300, 31, 22, "#ffab5f83");
  }
  oval(300, 24, 13, 11, "#35192a");
  oval(299, 24, 12, 10, "#bc4444");
  oval(296, 24, 9, 9, "#f66c4b");
  for (let i = 0; i < 34; i++) {
    const v = Math.floor(i * 0.35);
    box(282 + i, 18 + v, 1, 9, "#6c2538");
    box(282 + i, 19 + v, 1, 7, i < 19 ? "#ff8355" : "#ca4340");
    box(282 + i, 24 + v, 1, 2, gold);
    box(282 + i, 26 + v, 1, 1, cream);
  }
  line(284, 19, 293, 22, "#ffd289");
  oval(297, 30, 5, 4, lit ? cream : "#89646f");
  if (lit) glow(297, 31, 18, "#ffe599be");
}

function writing(p: Pen, lit: boolean) {
  const { box, line, oval, glow, dot, g } = p;
  box(0, 68, w, 28, "#412238");
  box(0, 68, w, 1, "#b86657");
  if (lit) glow(280, 77, 97, "#f3964ee8");
  const rand = noise(6);
  for (let i = 0; i < 164; i++)
    box(rand(w), 69 + rand(27), 3 + rand(23), 1, i % 2 ? "#38132955" : "#ffbf8150");
  for (const y of [77, 90]) {
    box(0, y, w, 1, "#281326bb");
    box(0, y + 1, w, 1, "#ffcd8855");
  }
  lamp(p, lit);
  // Plant, books and a jar of pencils.
  stack(p, 121, 74, ["#3a5265", "#a84751", "#3c395c"]);
  stack(p, 344, 81, ["#3e2543", "#308384", "#b94745", "#553551"]);
  for (let i = 0; i < 11; i++) {
    const x = 165 + Math.cos(i * 1.66) * (8 + (i % 6)),
      y = 39 + ((i * 7) % 20);
    line(165, 60, x, y, "#23636a");
    oval(x, y, 3, 4, i % 3 === 0 ? "#357a73" : "#17475a");
    line(x - 1, y - 3, x - 2, y, "#7bb386");
  }
  box(158, 59, 14, 13, "#7d3a44");
  box(168, 59, 4, 13, "#c1604b");
  box(156, 57, 18, 4, "#ad4745");
  box(158, 57, 15, 1, gold);
  for (let i = 0; i < 6; i++) {
    const x = 369 + i * 3;
    line(378, 56, x, 32 + ((i * 7) % 11), ink);
    line(377, 57, x - 1, 32 + ((i * 7) % 11), i % 2 ? gold : red);
  }
  box(368, 49, 15, 21, ink);
  box(369, 50, 13, 2, "#9e5451");
  box(370, 52, 2, 14, "#823d4b");
  // Enamel mug.
  oval(227, 76, 13, 2, "#3a192b");
  oval(233, 67, 6, 6, "#f8935a");
  oval(233, 67, 4, 4, "#85423b");
  box(217, 59, 17, 16, "#c64c42");
  box(218, 60, 3, 15, "#952f40");
  box(230, 60, 3, 14, "#f98959");
  oval(225, 60, 8, 2, cream);
  oval(225, 60, 7, 1, "#502035");
  box(232, 62, 1, 6, cream);
  p.sprite(222, 65, [".cc.cc.", "ccccccc", "ccccccc", ".ccccc.", "..ccc..", "...c..."], {
    c: cream,
  });
  // Bound pages curve into the centre fold. The pen lies across the right page.
  oval(271, 86, 43, 4, "#2c1729");
  for (let i = -36; i <= 36; i++) {
    const bend = Math.sin((Math.abs(i) * Math.PI) / 40);
    const x = 271 + i;
    const y = 66 - bend * 5;
    const edge = 88 - bend * 4;
    box(x, y + 1, 1, edge - y + 3, "#762e40");
    box(x, y, 1, edge - y + 2, "#d77850");
    box(x, y, 1, edge - y + 1, "#ffbd70");
    box(x, y, 1, edge - y - 1, Math.abs(i) < 3 ? "#e79957" : i < 0 ? "#ffcf82" : "#ffebac");
    if (Math.abs(i) > 5 && Math.abs(i) < 32) {
      for (let j = 0; j < 5; j++)
        if (rand(13) > 1 && (j !== 4 || Math.abs(i) > 17))
          dot(x, y + 5 + j * 3, j === 0 ? "#9c4140" : "#ab6552");
    }
  }
  box(270, 66, 1, 22, "#ad5447");
  box(264, 80, 4, 14, "#c63240");
  box(264, 80, 1, 14, red);
  box(265, 93, 2, 1, ink);
  for (let i = 0; i < 4; i++) line(284, 81 + i, 306, 68 + i, ink);
  line(285, 82, 306, 69, "#28526a");
  line(284, 81, 281, 85, "#965145");
  line(300, 71, 301, 75, gold);
  line(304, 69, 305, 72, cream);
  const shade = g.createLinearGradient(0, 0, 208, 0);
  shade.addColorStop(0, "#110f1e");
  shade.addColorStop(0.5, "#110f1ec4");
  shade.addColorStop(1, "#110f1e00");
  g.fillStyle = shade;
  g.fillRect(0, 66, 210, 30);
}

function footprints({ sprite, glow }: Pen, progress: number, seconds: number) {
  const toes = [".m.m.", "m...m", "..m..", ".mmm.", ".mmm."];
  const prints = [
    [238, 77],
    [243, 68],
    [250, 75],
    [257, 66],
    [264, 73],
    [273, 68],
  ];
  prints.forEach(([x, y], i) => {
    if (progress < 0.26 + 0.11 * i) return;
    glow(x + 2, y + 2, 7, "#86ece779");
    sprite(x, y, toes, { m: mint });
  });
  // Tiny hand-lettered sleep marks float out of the window seat.
  for (let i = 0; i < 2; i++) {
    const age = (seconds * 5 + i * 10) % 21;
    if (age < 17)
      sprite(188 - age * 0.5, 49 - age, ["mmmm", "..m.", ".m..", "mmmm"], {
        m: age > 11 ? mint : cream,
      });
  }
}

export function animateDesk(
  canvas: HTMLCanvasElement,
  proof: boolean,
  lit: boolean,
  changed: boolean,
) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const base = plate((p) => {
    windowView(p, proof);
    writing(p, lit);
    if (!lit) {
      p.box(0, 0, w, 96, "#0c1344a1");
      p.glow(243, 18, 51, "#76dbff3a");
      crescent(p, 242, 18, 10);
    }
  }, w);
  const p = pens(g);
  const { box, dot, oval } = p;
  let progress = changed ? 0 : 1,
    now = 0;
  const draw = (t: number) => {
    g.drawImage(base, 0, 0);
    sparks(
      p,
      t,
      [
        [166, 12],
        [204, 18],
        [228, 9],
        [261, 23],
        [280, 9],
        [234, 39],
      ],
      proof ? mint : cream,
    );
    oval(194, 76, 22, 2, "#24142b");
    const pull = progress < 0.45 ? Math.round(4 * Math.sin((progress * Math.PI) / 0.45)) : 0;
    p.line(311, 37, 311, 50 + pull, lit ? "#7d4546" : "#b49cca");
    p.glow(311, 51 + pull, 5, "#ffdf9370");
    box(310, 49 + pull, 3, 4, lit ? gold : mint);
    drawCat(p, 196, 76, { scale: 2, time: t, sleep: !lit });
    if (!lit) footprints(p, progress, t);
    else if (progress < 1) p.glow(298, 32, 48 * (1 - progress), "#ffde856d");
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 12; i++) {
        const age = (i + t * 6 + j * 5) % 17;
        if (age < 3 || age > 15) continue;
        box(
          221 + j * 6 + Math.sin(age * 0.58 + t * 2 + j) * 1.5,
          60 - age,
          age > 9 ? 2 : 1,
          1,
          age > 10 ? "#ffe2c34d" : "#ffe5c68d",
        );
      }
    if (lit)
      for (let i = 0; i < 13; i++) {
        const y = (i * 13 + t * 3) % 33;
        dot(
          267 + ((i * 19) % 42) + Math.sin(i + t) * 2,
          67 - y,
          y > 25 ? "#ffd89955" : "#ffdca2ba",
        );
      }
    const streak = (t * 65) % 567;
    if (streak < 65) {
      for (let i = 0; i < 9; i++)
        dot(259 - streak + i * 2, 5 + streak * 0.43 - i * 0.86, i < 2 ? cream : "#ffdeb576");
    }
  };
  const stop = ambientClock(canvas, 9, (t) => {
    now = t;
    draw(t);
  });
  const stopPull = changed
    ? sequence(18, 620, (i) => {
        progress = i / 18;
        draw(now);
      })
    : undefined;
  return () => {
    stop();
    stopPull?.();
  };
}
