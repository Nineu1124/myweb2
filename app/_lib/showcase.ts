import { kitten, pens, postcard, type Pen } from "./art";
import { charm } from "./souvenirs";
import type { StudyId } from "./projects";
const ink = "#0e0c1c",
  wine = "#43253e",
  red = "#ff796f",
  peach = "#ffa577",
  milk = "#fff1c8",
  ice = "#8ff5de",
  teal = "#458395";
const { sin, cos, round, floor, abs } = Math;
function grain(p: Pen, t: number, light: string) {
  for (let i = 0; i < 190; i++) {
    const x = (i * 61.73) % 360,
      y = (i * i * 7.17 + 100 - ((t * ((i % 3) + 1)) % 100)) % 100;
    p.dot(x, y, i % 6 ? light + "70" : milk);
    if (i % 21 === floor(t * 2) % 21) {
      p.box(x - 1, y, 3, 1, light);
      p.box(x, y - 1, 1, 3, light);
    }
  }
}
function theatre(p: Pen, f: number, t: number) {
  const { box, g, oval, line, dot, glow } = p;
  box(0, 0, 360, 120, "#24162b");
  for (let i = 0; i < 360; i += 12) {
    box(i, 0, 8, 100, i % 24 ? "#652944" : "#48233d");
    box(i, 0, 2, 100, "#953a50");
    box(i + 9, 0, 3, 100, "#31172e");
  }
  for (const x of [8, 330]) {
    box(x, 0, 22, 110, wine);
    box(x + 5, 0, 12, 110, "#5f3044");
    for (let i = 0; i < 3; i++) box(x + 6 + 4 * i, 16, 2, 69, "#321833");
    box(x + 3, 10, 16, 4, peach);
    box(x + 4, 14, 14, 1, milk);
    box(x + 2, 84, 18, 5, peach);
    for (let j = 0; j < 3; j++) {
      box(x + 6 + j * 4, 30 + (j % 2) * 3, 2, 14, milk);
      glow(x + 7, 37, 17, "#ff8c486d");
    }
  }
  for (let i = -13; i < 400; i += 43) {
    oval(i, -4, 36, 16, peach);
    oval(i, -6, 37, 16, "#6b2947");
    oval(i, -7, 30, 12, "#883550");
  }
  box(120, 9, 184, 89, ink);
  box(122, 11, 180, 85, peach);
  box(123, 12, 178, 83, wine);
  postcard(p, 126, 15, 172, 77, f === 1 ? "dusk" : "night", f);
  if (f === 0) {
    box(126, 15, 172, 77, "#0b092575");
    for (let i = 0; i < 9; i++) {
      const x = 185 + (i % 3) * 19,
        y = 26 + floor(i / 3) * 19;
      if (i === 8) {
        box(x, y, 16, 16, "#332640");
        const d = round(9 + sin(t * 2) * 9);
        glow(x + 8 + d, y + 8 - d, 26, "#ff705daa");
        box(x + d, y - d, 16, 16, red);
      } else {
        box(x - 1, y, 16, 16, teal);
        box(x, y, 16, 16, milk);
      }
    }
  } else if (f === 1) {
    for (let i = 0; i < 3; i++) {
      const x = 149 + i * 46,
        y = 42 + sin(t * 2 + i) * 3;
      box(x, y, 36, 19, i === 1 ? red : milk);
      box(x + 2, y + 2, 32, 15, ink);
      for (let a = 0; a < 8; a++) dot(x + 25, y + a * 2, i === 1 ? red : milk);
      charm(p, x + 5, y + 2, [6, 1, 3][i], t);
      box(x + 29, y + 5, 2, 8, peach);
    }
  } else {
    glow(208, 56, 40, "#edb07d6b");
    kitten(p, 184, 30, t, false, false, 3);
    box(234, 46 + sin(t * 3) * 4, 6, 6, red);
  }
  for (let i = 0; i < 38; i++) box(126, 15 + i * 2, 172, 1, "#140e1f24");
  for (let x = 0; x < 360; x += 5) {
    box(x, 92, 4, 5, "#733048");
    box(x, 92, 4, 1, peach);
  }
  for (let x = 100; x < 297; x++) {
    const rise = (x - 100) * 0.2;
    box(x, 59 - rise, 1, rise * 1.8 + 6, "#ffe8a525");
  }
  grain(p, t, peach);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 16; i++) {
      const x = i * 26 - j * 7,
        y = 96 + j * 10;
      box(x + 2, y, 20, 12, j === 2 ? wine : red);
      box(x, y + 2, 24, 11, j === 2 ? ink : "#68243e");
      box(x + 2, y + 4, 20, 11, j === 0 ? "#472038" : ink);
    }
  box(0, 72, 111, 48, ink);
  box(0, 72, 111, 2, peach);
  box(40, 43, 53, 29, ink);
  box(42, 44, 49, 26, "#553044");
  box(42, 44, 49, 2, peach);
  box(45, 48, 43, 19, "#291931");
  for (let i = 0; i < 6; i++) box(49 + i * 4, 51, 2, 9, "#824154");
  box(78, 50, 6, 6, red);
  box(79, 51, 3, 3, milk);
  box(90, 55, 14, 12, ink);
  box(100, 52, 5, 18, peach);
  box(104, 55, 3, 13, milk);
  glow(107, 61, 19, "#ffd17caa");
  line(49, 25, 82, 25, peach);
  for (const x of [48, 82]) {
    oval(x, 29, 16, 16, ink);
    oval(x, 29, 15, 15, peach);
    oval(x, 29, 13, 13, wine);
    oval(x, 29, 3, 3, milk);
    dot(x, 29, ink);
    for (let i = 0; i < 6; i++) {
      const a = t * 1.7 + (i * Math.PI) / 3;
      oval(x + round(9 * cos(a)), 29 + round(9 * sin(a)), 3, 3, ink);
    }
  }
  for (let j = 0; j < 3; j++) {
    box(21 + j * 21, 80, 16, 4, wine);
    box(21 + j * 21, 80, 7, 2, j === f ? ice : peach);
  }
  g.save();
  g.translate(134, 101);
  kitten(p, 0, 0, t);
  g.restore();
}
function ruins(p: Pen, f: number, t: number) {
  const { box, g, oval, glow, line, dot } = p;
  const sun = [91, 180, 269][f],
    tint = [ice, milk, peach][f];
  const sky = g.createLinearGradient(0, 0, 0, 93);
  sky.addColorStop(0, "#10172f");
  sky.addColorStop(0.55, ["#23617b", "#45627b", "#865974"][f]);
  sky.addColorStop(1, ["#82dbcc", "#ffc28a", "#ff9277"][f]);
  g.fillStyle = sky;
  g.fillRect(0, 0, 360, 120);
  glow(sun, 42, 66, tint + "66");
  oval(sun, 42, 25, 25, tint);
  for (let i = 0; i < 15; i++) {
    const x = ((i * 73 + floor(t * 3)) % 425) - 66,
      y = 19 + i * 4.3;
    box(x, y, 13 + i * 3, 1, "#ffe5bf61");
    box(x + 17, y - 2, 8, 1, "#ffe5bf41");
  }
  for (let i = 0; i < 3; i++) {
    for (let x = 0; x < 360; x++) {
      const y =
        50 +
        i * 12 +
        sin(x * 0.09 + 4 * i) * 5 +
        sin(x * 0.3) * 2 +
        14 * cos((x - 165) * 0.028 + i);
      box(x, y, 1, 60, ["#3249605c", "#19395293", "#17243e"][i]);
    }
  }
  for (let i = 0; i < 38; i++) {
    const x = (i * 19) % 355,
      y = 32 + abs(sin(i * 11)) * 43;
    if (abs(x - 180) > 39) {
      box(x, y, 5, 62, "#1c334eb7");
      box(x, y, 1, 60, "#ecbd8576");
    }
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = 171 + sign * (31 + 41 * j),
        y = [13, 33, 23, 6][j];
      box(x, y, 19, 89, "#0c1a2c");
      box(x + 2, y, 15, 80, "#244457");
      box(x + 3, y, 2, 79, "#568182");
      box(x + 13, y, 2, 79, "#132738");
      box(x + 8, y, 2, 53, tint + "95");
      for (let i = 0; i < 4; i++) {
        box(x - 2, y + i * 3, 23, 2, ink);
        box(x - 2, y + i * 3, 22, 1, i ? teal : tint);
      }
      box(x + 4, y - 4, 11, 4, "#162639");
      box(x + 7, y - 8, 5, 5, peach);
      box(x + 8, y - 9, 3, 5, milk);
      box(x - 3, 79, 25, 3, ink);
      box(x - 2, 82, 23, 1, tint);
      box(x - 5, 83, 29, 7, "#162235");
      for (let i = 0; i < 7; i++) dot(x + 6 + (i % 3), y + 20 + 5 * i, tint);
    }
  }
  box(157, 20, 47, 7, "#163044");
  box(157, 20, 47, 2, peach);
  box(157, 26, 47, 1, ice);
  for (let i = 0; i < 4; i++) {
    box(158 + i * 2, 27 + i * 2, 4, 3, "#1c3c49");
    box(199 - i * 2, 27 + i * 2, 4, 3, "#1c3c49");
  }
  box(0, 85, 360, 35, ink);
  for (let i = 0; i < 12; i++) {
    const y = 74 + i * 4,
      w = 20 + 4 * i;
    box(180 - w, y, w * 2, 4, "#172539");
    box(180 - w, y, w * 2, 1, i % 3 ? teal : ice);
  }
  for (let side = 0; side < 3; side++) {
    const dx = 89 * (side - 1),
      x = 180 + dx,
      k = f === side ? tint : teal;
    for (let i = 0; i < 22; i++) {
      const px = x - (dx * i) / 22;
      box(px - 3, 82 + i * 1.55, 7, 1, k);
      if (f === side) box(px - 1, 82 + i * 1.55, 3, 1, milk);
    }
    const y = 50 + round(3 * sin(t * 2 + side)),
      r = f === side ? 10 : 5;
    if (f === side) {
      glow(x, y, 30, k + "d0");
      box(x - 1, y, 3, 31, k);
      box(x, y, 1, 32, milk);
    }
    for (let i = -r; i <= r; i++) {
      const a = r - abs(i);
      box(x - a, y + i, a * 2 + 1, 1, k);
      if (a > 1) box(x - a + 2, y + i, a * 2 - 3, 1, ink);
    }
    box(x - 1, y - 2, 3, 5, red);
  }
  for (let i = 0; i < 110; i++) {
    const x = (i * 51.17) % 360,
      y = 102 + sin(i * 6.6) * 8 + (abs(x - 180) < 72 ? 23 : 0);
    box(x, y, 23, 24, ink);
    box(x, y, 16, 1, teal);
  }
  grain(p, t, tint);
  box(178, 89, 5, 9, ink);
  box(179, 85, 3, 4, ink);
  line(181, 90, 188, 92, red);
  line(188, 92, 190, 91, red);
}
function workshop(p: Pen, f: number, t: number) {
  const { g, box, line, glow, oval, dot } = p;
  box(0, 0, 360, 120, "#19142e");
  const lamp = [ice, peach, red][f];
  glow(180, 57, 142, lamp + "60");
  for (let j = 0; j < 2; j++) {
    g.save();
    if (j) {
      g.translate(360, 0);
      g.scale(-1, 1);
    }
    for (let i = 0; i < 6; i++) {
      const y = 13 + 13 * i;
      box(0, y, 102, 2, wine);
      line(100, y, 125, y + 19, teal);
      box(125, y + 19, 21, 1, teal);
      dot(99, y, milk);
      box(20 + ((t * 24 + i * 12) % 79), y, 6, 1, i % 2 ? red : ice);
    }
    for (let i = 0; i < 3; i++) {
      const x = 13 + i * 29,
        y = 18 + 5 * i;
      box(x, y, 25, 67, ink);
      box(x + 1, y + 1, 23, 63, "#563750");
      box(x + 2, y + 2, 21, 60, "#261b33");
      for (let k = 0; k < 8; k++) {
        box(x + 5, y + 5 + 7 * k, 15, 4, ink);
        box(x + 6, y + 6 + 7 * k, 5, 2, i === f ? lamp : teal);
        if ((floor(t * 3) + k + i) % 4) box(x + 15, y + 6 + 7 * k, 3, 2, i % 2 ? peach : red);
      }
      if (f === i) {
        glow(x + 12, y, 22, lamp + "59");
        box(x + 3, y, 19, 2, lamp);
      }
    }
    line(112, 0, 112, 20, wine);
    box(109, 17, 7, 6, ink);
    box(105, 23, 15, 4, peach);
    box(107, 27, 11, 2, milk);
    glow(112, 30, 22, "#ffc36f64");
    g.restore();
  }
  const dy = round(2 * sin(3 * t));
  box(0, 85, 360, 35, ink);
  for (let i = 0; i < 21; i++) {
    const x = ((i * 19 + t * 12) % 390) - 20;
    oval(x, 101, 8, 8, "#664258");
    oval(x, 101, 6, 6, wine);
    box(x - 3, 100, 6, 2, teal);
  }
  for (const y of [87, 112]) {
    box(0, y, 360, 3, "#7d4055");
    box(0, y, 360, 1, peach);
  }
  for (let i = 0; i < 6; i++) {
    const x = ((i * 81 + floor(t * 15)) % 486) - 45;
    box(x, 62, 31, 25, wine);
    box(x + 1, 63, 29, 22, peach);
    box(x + 3, 65, 25, 18, ink);
    charm(p, x + 7, 67, [5, 3, 8][(i + f) % 3], t);
  }
  g.save();
  g.translate(0, dy);
  box(152, 76, 56, 22, ink);
  box(155, 76, 50, 20, red);
  box(159, 80, 42, 13, wine);
  for (let i = 0; i < 3; i++) box(163 + i * 12, 85, 9, 4, i === f ? lamp : ink);
  box(178, 14, 4, 24, ink);
  box(179, 15, 1, 18, milk);
  oval(180, 14, 6, 6, wine);
  oval(180, 13, 4, 4, red);
  box(178, 10, 3, 2, milk);
  glow(180, 13, 15, "#ff7a70a0");
  box(122, 47, 116, 20, ink);
  box(124, 49, 112, 16, teal);
  for (const x of [126, 228]) {
    box(x, 50, 6, 14, ice);
    box(x - 2, 55, 10, 3, teal);
  }
  box(133, 34, 94, 39, ink);
  box(138, 29, 84, 49, ink);
  box(135, 35, 90, 36, peach);
  box(139, 31, 82, 44, peach);
  box(139, 31, 80, 2, milk);
  box(138, 71, 84, 4, red);
  box(141, 39, 78, 28, wine);
  box(144, 37, 72, 32, wine);
  box(144, 40, 72, 26, ink);
  for (let y = 43; y < 65; y += 3) box(145, y, 70, 1, "#24213a");
  if (f === 0) {
    const blink = t % 4 > 3.65;
    for (const x of [160, 193]) {
      box(x, blink ? 52 : 46, 7, blink ? 2 : 11, ice);
      glow(x + 3, 51, 12, "#7affcc44");
      box(x - 3, 58, 11, 2, "#d9596a");
    }
    line(174, 54, 177, 57, ice);
    line(177, 57, 182, 57, ice);
    line(182, 57, 185, 54, ice);
    box(223, 9, 39, 20, milk);
    box(227, 29, 4, 4, milk);
    for (let i = 0; i < 3; i++) box(231 + i * 9, 17 + sin(t * 5 + i) * 2, 5, 5, ink);
  } else if (f === 1) {
    for (let i = 0; i < 3; i++) {
      box(151 + i * 21, 46, 16, 14, peach);
      box(153 + i * 21, 48, 12, 10, ink);
      if (floor(t * 2) % 3 === i) box(156 + i * 21, 50, 6, 6, ice);
    }
  } else {
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(154 + i * 20, 48);
      charm(p, 0, 0, [0, 6, 1][i], t);
      g.restore();
    }
  }
  for (const x of [128, 211]) {
    box(x, 80, 21, 16, ink);
    box(x + 2, 82, 17, 15, peach);
    for (let i = 1; i < 4; i++) box(x + 1 + i * 4, 90, 2, 7, wine);
  }
  g.restore();
}
export function paintStudy(canvas: HTMLCanvasElement, id: StudyId, frame: number) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const p = pens(g);
  const draw = { "ninth-pixel": theatre, echoes: ruins, "talking-bot": workshop }[id];
  return (t: number) => draw(p, frame, t);
}
