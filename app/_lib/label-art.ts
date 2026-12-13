import { pens, type Pen } from "./art";
import { drawCat } from "./cat";
import type { ProjectId } from "./projects";

const { sin, cos, PI, round: r, abs } = Math;
const ink = "#101027",
  cream = "#fff3cc",
  coral = "#ff705f",
  mint = "#8affda",
  amber = "#ffbc65";
type Scene = (p: Pen) => (t: number) => void;

// All labels share one 160 × 80 print grid. Paint the scenery once per mount.
export function labelArt(canvas: HTMLCanvasElement, id: ProjectId) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const layer = document.createElement("canvas");
  layer.width = canvas.width;
  layer.height = canvas.height;
  const base = layer.getContext("2d");
  if (!base) return;
  const p = pens(g);
  const animate = scenes[id](p);
  base.drawImage(canvas, 0, 0);
  return (t: number) => {
    g.drawImage(layer, 0, 0);
    animate(t);
  };
}
function gradient({ g }: Pen, colors: string[], end = 80) {
  const sky = g.createLinearGradient(0, 0, 0, end);
  colors.forEach((c, i) => sky.addColorStop(i / (colors.length - 1), c));
  g.fillStyle = sky;
  g.fillRect(0, 0, 160, 80);
}
function star(p: Pen, x: number, y: number, k: number, c: string) {
  p.box(x - k, y, k * 2 + 1, 1, c);
  p.box(x, y - k, 1, k * 2 + 1, c);
  p.dot(x, y, cream);
}
function lights(p: Pen, n: number, c: string) {
  for (let i = 1; i < n; i++) p.dot((i * 41) % 159, (i * i * 17) % 59, c);
}
const studio: Scene = (p) => {
  const { box, oval, line, glow, dot } = p;
  gradient(p, ["#11143d", "#265fad", "#ec83ac"], 58);
  lights(p, 69, "#b5dcff");
  glow(119, 20, 34, "#abe7ff99");
  oval(119, 20, 14, 14, "#cefcff");
  oval(124, 16, 12, 12, "#3d69af");
  for (let i = 0; i < 20; i++)
    box((i * 27) % 159, 17 + ((i * 7) % 22), 8 + (i % 5) * 4, 1, "#998fe39c");
  for (let i = 0; i < 26; i++) {
    const x = i * 7,
      y = 31 + ((i * 17) % 14);
    box(x, y, 8, 28, "#252859");
    box(x + 2, y - 3, 1, 3, ink);
    for (let j = 0; j < 4; j++)
      box(x + 2 + (j % 2) * 3, y + 2 + (j % 3) * 4, 2, 2, j % 2 ? "#5686d7" : amber);
  }
  for (const x of [5, 40, 101, 147]) {
    box(x, 0, 4, 58, ink);
    box(x, 0, 1, 58, "#62527e");
  }
  box(0, 6, 160, 2, ink);
  box(0, 49, 160, 4, ink);
  box(0, 60, 160, 20, ink);
  box(0, 60, 160, 3, "#7c5175");
  box(0, 65, 160, 1, "#352755");
  box(0, 74, 160, 2, "#3d2c58");
  for (let i = 0; i < 5; i++) {
    const x = i * 3;
    box(x, 34 + (i % 3) * 4, 3, 26, i % 2 ? "#945879" : "#383361");
    box(x, 49, 2, 2, amber);
  }
  // Two monitors, the same job split into independent timelines.
  for (const [x, y, w, h] of [
    [21, 29, 29, 27],
    [47, 17, 49, 36],
  ]) {
    box(x + w * 0.5 - 3, y + h, 6, 63 - y - h, ink);
    box(x + w * 0.5 - 7, 61, 14, 2, "#54467a");
    box(x, y, w, h, ink);
    box(x + 1, y + 1, w - 2, 1, "#a194bb");
    box(x + 3, y + 4, w - 6, h - 8, "#15335e");
    box(x + 3, y + 4, w - 6, 2, "#5596e6");
    dot(x + w - 5, y + h - 2, mint);
    for (let i = 0; i < (h - 10) / 3; i++) {
      box(x + 5, y + 8 + i * 3, 2, 1, mint);
      box(
        x + 9 + (i % 3) * 2,
        y + 8 + i * 3,
        (w - 21) * (0.25 + 0.12 * (i % 6)),
        1,
        [coral, cream, mint, "#5493e3"][i % 4],
      );
    }
    glow(x + w * 0.45, y + h * 0.52, w * 0.5, "#55d6ff41");
  }
  box(53, 67, 37, 5, "#785b84");
  for (let i = 0; i < 12; i++) box(54 + i * 3, 67, 2, 2, "#aec4ff");
  box(98, 58, 11, 9, coral);
  box(98, 58, 11, 2, cream);
  box(109, 60, 3, 5, amber);
  box(109, 61, 2, 3, ink);
  // Anglepoise lamp.
  for (let i = 0; i < 3; i++) {
    line(144 - i, 59, 137 - i, 39, ink);
    line(137 - i, 39, 125 - i, 46, ink);
  }
  line(145, 58, 138, 39, "#e09789");
  line(137, 38, 124, 45, "#f3a088");
  box(134, 37, 5, 4, "#764d75");
  dot(136, 38, amber);
  box(116, 44, 13, 4, "#b65066");
  box(114, 47, 16, 2, "#ed765e");
  box(113, 48, 18, 3, ink);
  box(115, 51, 14, 2, amber);
  box(133, 58, 16, 3, ink);
  glow(121, 55, 23, "#ffc160c9");
  box(103, 72, 31, 1, "#c8857d");
  return (t) => {
    star(p, 85, 11, r(1 + sin(t * 2)), mint);
    box(52, 23 + ((t * 11) % 25), 38, 1, "#61eaff5c");
    if (t % 1 < 0.65) box(61, 48, 4, 1, cream);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 8; i++) dot(100 + j * 4 + sin(i * 0.67 - t * 3), 56 - i, "#ffe1d794");
    for (let j = 0; j < 6; j++) dot(122 + sin(t + j) * 13, 44 + ((t * 4 + j * 5) % 20), cream);
  };
};
const harbor: Scene = (p) => {
  const { box, line, oval, glow, dot } = p;
  gradient(p, ["#177ab2", "#6bd1d7", "#ffdb9c"], 47);
  glow(100, 32, 33, "#fff7aecc");
  oval(100, 32, 15, 15, "#ffefbb");
  for (const [x, y] of [
    [6, 14],
    [45, 24],
    [113, 10],
    [138, 31],
  ]) {
    for (let i = 0; i < 5; i++) box(x + i * 5, y - (i % 3) * 2, 11, 5 + (i % 3) * 2, cream);
    box(x - 6, y + 5, 48, 1, "#ffe4af");
    box(x - 4, y + 8, 22, 1, cream);
  }
  for (let i = 0; i < 160; i++) {
    const y = 38 + 5 * sin(i * 0.069) + 2 * sin(i * 0.22);
    box(i, y, 1, 26, "#5687a4");
    box(i, y, 1, 1, "#96b8b5");
  }
  box(0, 47, 160, 33, "#187da6");
  box(0, 48, 160, 6, "#3cb2bd");
  box(0, 54, 160, 2, "#40c8c2");
  box(0, 69, 160, 11, "#125182");
  for (let i = 0; i < 110; i++)
    box((i * 19) % 160, 47 + ((i * 17) % 33), (i % 7) + 2, 1, i % 4 ? "#7ce6d39e" : "#f3fdca");
  for (let x = 0; x < 66; x++) {
    const y = 37 + r(x * 0.34) + r(sin(x * 0.4) * 2);
    box(x, y, 1, 61 - y, "#1d4161");
    box(x, y, 1, 4, "#4a977f");
    box(x, y, 1, 1, "#b3dd92");
  }
  for (let i = 0; i < 9; i++) box(3 + i * 6, 51 + (i % 4) * 2, 4, 5, i % 2 ? "#325470" : "#25445a");
  // Beacon keep and keeper's cottage.
  for (let y = 0; y < 25; y++) {
    const w = 4 + r(y / 10);
    box(30 - w, 20 + y, w * 2 + 1, 1, y % 12 < 6 ? "#cf4341" : cream);
    box(30 + w - 2, 20 + y, 3, 1, y % 12 < 6 ? "#9c3548" : "#abb8be");
  }
  box(24, 13, 13, 8, ink);
  box(25, 14, 11, 5, amber);
  box(28, 14, 1, 5, ink);
  box(33, 14, 1, 5, ink);
  for (let i = 0; i < 7; i++) box(30 - i, 6 + i, i * 2 + 1, 1, coral);
  box(30, 3, 1, 4, ink);
  box(22, 19, 17, 2, ink);
  box(29, 29, 2, 4, ink);
  box(28, 39, 4, 6, ink);
  box(9, 33, 12, 8, cream);
  box(7, 31, 16, 4, "#c14349");
  box(12, 36, 3, 3, ink);
  return (t) => {
    glow(30, 16, 11 + sin(3 * t) * 3, "#ffc34ab3");
    for (let i = 0; i < 8; i++)
      box(((t * 7 + 23 * i) % 173) - 9, 51 + ((i * 13) % 28), 3 + i, 1, cream);
    for (let j = 0; j < 3; j++) {
      const x = 55 + j * 11 + ((t * 4) % 48),
        y = 10 + (j % 2) * 5;
      line(x, y, x + 3, y + sin(t * 5 + j) * 2, ink);
      line(x, y, x - 3, y + sin(t * 5 + j) * 2, ink);
    }
    const x = r(103 + sin(t * 0.6) * 3),
      y = r(62 + sin(t * 2) * 1.3);
    box(x - 2, y - 43, 2, 42, ink);
    box(x, y - 42, 11, 5, "#ef5246");
    box(x, y - 42, 2, 5, cream);
    for (let j = 0; j < 28; j++) {
      box(x - 3 - j, y - 34 + j, 1, 28 - j, j % 8 === 0 ? "#ffe0ae" : cream);
      if (j < 22) box(x + 1 + j, y - 29 + j, 1, 23 - j, j % 7 ? "#f9efdb" : "#c4e1de");
    }
    for (let i = 0; i < 4; i++) {
      box(x - 21 + i * 11, y - 6, 10, 6, [coral, amber, "#3083a0", coral][i]);
      box(x - 20 + i * 11, y - 5, 8, 1, "#ffe3b7");
    }
    for (let i = 0; i < 7; i++)
      box(x - 28 + i, y + i, 58 - i * 2, 1, i === 0 ? cream : i === 5 ? coral : ink);
    for (let i = 0; i < 14; i++) dot(x - 19 + i * 3, y + 3, amber);
    box(x - 34, y + 7, 65, 1, "#85ece1");
    box(x + 24, y + 5, 13, 1, cream);
  };
};
const forest: Scene = (p) => {
  const { box, dot, line, glow, oval } = p;
  gradient(p, ["#10364a", "#408c83", "#fcd982"], 57);
  oval(55, 27, 16, 16, "#fdf3b7");
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 21; j++) {
      const x = j * 8 - 4,
        y = r(36 + i * 10 - abs(x - 80) * 0.27 + sin(j * 7 + i * 3) * 6);
      const c = ["#559986", "#216264", "#0e3441"][i];
      for (let k = 0; k < 8; k++) box(x - k * 1.4, y + k * 3, k * 3 + 2, 10, c);
      box(x - 1, y, 3, 54, c);
    }
  }
  for (let j = 0; j < 16; j++) {
    const x = j * 10,
      y = 64 - r(abs(j - 8) / 3) * 4;
    box(x, y, 10, 26, ink);
    box(x, y, 10, 3, "#477054");
    box(x, y, 10, 1, "#b5cd79");
    for (let k = 0; k < 5; k++) box(x + k * 2, y + ((7 * k + j) % 10), 2, 2, "#345143");
  }
  // Copper piping and a stack of server bays.
  for (let i = 0; i < 3; i++) {
    box(39 + i * 5, 48 - i * 6, 31, 3, "#074046");
    box(39 + i * 5, 48 - i * 6, 28, 1, "#ee9a59");
    box(39 + i * 5, 48 - i * 6, 3, 21, "#91534a");
  }
  box(59, 20, 46, 45, ink);
  box(105, 20, 9, 44, "#20353c");
  for (let i = 0; i < 3; i++) {
    const y = 25 + i * 12;
    box(62, y, 41, 10, "#556456");
    box(63, y + 1, 39, 8, "#22363b");
    box(63, y + 1, 22, 8, "#101f26");
    for (let j = 0; j < 5; j++) box(65 + j * 4, y + 3, 2, 4, "#517260");
    for (let k = 0; k < 3; k++) line(106, y + 2 + k * 3, 112, y + 2 + k * 3, ink);
  }
  box(56, 17, 59, 5, "#6a5d48");
  box(56, 16, 59, 3, "#71a34e");
  box(57, 16, 52, 1, "#dee785");
  for (let i = 0; i < 29; i++) {
    box(56 + i * 2, 16 - (i % 3), 2, 3 + ((i * i) % 9), i % 2 ? "#446744" : "#739e45");
  }
  for (let i = 0; i < 9; i++)
    box(107 + (i % 3) * 2, 19 + i * 3, 3, 4, i % 3 ? "#4e8b4b" : "#93c563");
  for (const [x, y] of [
    [13, 49],
    [31, 61],
    [120, 57],
    [140, 43],
    [149, 65],
  ]) {
    box(x, y, 4, 8, cream);
    box(x - 5, y - 4, 14, 6, coral);
    box(x - 3, y - 6, 10, 3, coral);
    box(x + 3, y - 4, 2, 2, cream);
  }
  box(82, 6, 2, 10, ink);
  line(71, 16, 82, 9, ink);
  return (t) => {
    star(p, 83, 6, 2 + r(sin(t * 4)), amber);
    for (let i = 0; i < 3; i++) {
      const y = 29 + i * 12;
      glow(94, y, 15, "#61ffac75");
      for (let j = 0; j < 3; j++)
        box(89 + j * 5, y - 1, 3, 3, (r(t * 4) + j + i * 2) % 5 ? mint : amber);
    }
    for (let i = 0; i < 12; i++) {
      const x = i * 13 + 7 + sin(i + t) * 6,
        y = 30 + ((i * 17) % 40) + cos(t + i) * 4;
      glow(x, y, 4, "#ecfb64ad");
      dot(x, y, cream);
    }
  };
};

const abyss: Scene = (p) => {
  const { box, line, oval, glow, dot } = p;
  gradient(p, ["#210f2b", "#a52442", "#ff762c", "#6d1233"]);
  glow(80, 46, 53, "#ffbe53e0");
  for (let i = 0; i < 13; i++) {
    const x = i * 14,
      y = i % 2 ? 20 : 34;
    box(x, y, 10, 50, "#511531");
    box(x - 2, y - 4, 14, 4, "#651232");
    for (let j = 0; j < 3; j++) box(x + 3, y + 6 + j * 8, 3, 4, coral);
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 30; i++) {
      const x = 80 + d * (i + 50);
      box(x, 0, 1, 10 + (i % 7) * 2 + i * 0.68, ink);
      box(x, 69 - i * 0.66, 1, 40, ink);
    }
    for (let j = 0; j < 11; j++) box(80 + d * (18 + j * 6), 70 - (j % 4) * 2, 8, 30, ink);
    for (let i = 0; i < 3; i++) {
      const x = 80 + d * (55 + i * 9),
        y = 30 + (i % 2) * 8;
      box(x, y, 3, 26, ink);
      box(x - 2, y + 1, 7, 2, amber);
    }
  }
  // Fan three embossed cards around the time anchor.
  for (const d of [-1, 1, 0]) {
    const x = 80 + d * 26,
      y = d ? 24 : 15;
    for (let j = 0; j < 47; j++) {
      const off = r((j - 24) * d * 0.31),
        l = x - 16 - off;
      box(l, y + j, 33, 1, ink);
      if (j > 1 && j < 45) box(l + 2, y + j, 29, 1, d ? "#ea7647" : amber);
      if (j > 3 && j < 43) box(l + 4, y + j, 25, 1, d ? "#5e203a" : "#321b39");
    }
    if (d) {
      for (let i = -8; i < 9; i++) box(x - 8 + abs(i), y + 22 + i, 17 - abs(i) * 2, 1, coral);
      oval(x, y + 22, 3, 6, ink);
      dot(x, y + 20, cream);
    }
  }
  for (const y of [23, 51]) box(71, y, 19, 2, amber);
  line(73, 25, 87, 50, cream);
  line(87, 25, 73, 50, cream);
  star(p, 66, 18, 3, cream);
  star(p, 94, 58, 2, cream);
  return (t) => {
    const v = r(t * 6) % 10;
    for (let i = 0; i < 10; i++) {
      const w = 1 + r(i * 0.48);
      if (i < 10 - v) box(80 - w, 36 - i, 2 * w + 1, 1, amber);
      if (i > 9 - v) box(80 - w, 40 + i, 2 * w + 1, 1, amber);
    }
    box(80, 37, 1, 12 - v, amber);
    glow(80, 39, 12, "#ffb54288");
    for (let i = 0; i < 26; i++) {
      const x = (i * 23) % 160,
        y = 81 - ((t * 12 + i * 9) % 74);
      box(x + sin(t + i) * 4, y, 1, (i % 3) + 1, i % 2 ? cream : coral);
    }
  };
};

const robot: Scene = (p) => {
  const { box, line, glow, dot, oval } = p;
  gradient(p, ["#3d2058", "#a44f8a", "#ffb780"]);
  for (let j = 0; j < 18; j++) {
    const x = j * 10,
      y = 30 + ((j * 17) % 29);
    box(x, y, 9, 50, "#4d285d");
    box(x + 2, y - 8, 1, 9, ink);
    for (let i = 0; i < 5; i++) box(x + 2 + (i % 2) * 4, y + 3 + i * 4, 2, 2, "#ff9d92");
  }
  box(0, 67, 160, 15, ink);
  box(0, 67, 160, 2, "#cc6876");
  for (let i = 0; i < 9; i++) box(21 + i * 16, 73, 8, 2, "#4f2959");
  for (const side of [-1, 1]) {
    const x = 80 + side * 31;
    for (let i = 0; i < 7; i++) line(x, 52 + i, x + side * 10, 61 + i, ink);
    box(x - 4, 51, 8, 11, "#344467");
    box(x + side * 10 - 6, 58, 12, 10, ink);
    box(x + side * 10 - 5, 59, 10, 6, cream);
    box(x - 3, 33, 9, 14, ink);
    box(x - 2, 35, 7, 10, coral);
  }
  box(60, 49, 40, 22, ink);
  box(63, 54, 34, 11, "#8284ae");
  box(67, 55, 25, 8, ink);
  box(56, 18, 48, 38, ink);
  box(51, 22, 58, 30, ink);
  box(57, 20, 46, 32, cream);
  box(53, 24, 54, 23, cream);
  box(54, 45, 52, 5, "#bc8898");
  box(58, 49, 44, 3, "#745b89");
  box(58, 25, 44, 21, "#585678");
  box(59, 27, 42, 19, ink);
  box(62, 29, 36, 2, "#263359");
  box(79, 9, 3, 10, ink);
  box(76, 14, 9, 4, "#f98788");
  oval(80, 8, 4, 4, ink);
  box(78, 6, 5, 5, coral);
  dot(79, 7, cream);
  box(78, 40, 5, 1, mint);
  return (t) => {
    const blink = t % 3 > 0.2 ? 5 : 1;
    for (const x of [70, 89]) {
      glow(x, 35, 12, "#7ad8ffd4");
      box(x - 1, 36 - r(blink / 2), 4, blink, mint);
    }
    for (let i = 0; i < 5; i++) box(70 + i * 4, 58, 2, 2, (r(t * 6) + i) % 4 ? amber : mint);
    for (const [x, y] of [
      [10, 16],
      [117, 8],
    ]) {
      const v = y + r(sin(t * 2 + x) * 2),
        c = x === 10 ? cream : mint;
      box(x, v, 33, 19, ink);
      box(x + 2, v + 2, 29, 15, c);
      for (let i = 0; i < 6; i++) box(x + 18, v + 17 + i, 6 - i, 1, c);
      for (let i = 0; i < 3; i++) box(x + 8 + i * 7, v + 8 + r(sin(t * 5 + i) * 1.5), 3, 3, ink);
    }
    glow(80, 7, 10 + sin(t * 3) * 3, "#ff8a6cda");
  };
};
const booth: Scene = (p) => {
  const { box, oval, line, glow } = p;
  gradient(p, ["#181737", "#704372", "#ff9078"], 52);
  lights(p, 85, "#ffd19c");
  glow(98, 23, 34, "#ffb97596");
  oval(98, 23, 15, 15, cream);
  oval(104, 19, 13, 13, "#724675");
  for (let i = 0; i < 160; i++) {
    const y = 45 + 7 * sin(i * 0.072) + 2 * sin(i * 0.34);
    box(i, y, 1, 45, "#523254");
    box(i, y, 1, 1, "#d97677");
    box(i, 54 + 4 * sin(i * 0.15), 1, 30, "#251e40");
  }
  box(0, 58, 160, 22, "#81496c");
  for (let i = 0; i < 26; i++)
    box(78 + ((i * 17) % 70), 58 + ((i * 7) % 11), 11, 1, i % 3 ? "#ff9a76" : "#502e58");
  for (let i = 0; i < 6; i++) box(98 + i * 3, 32 + (i % 3) * 2, 29, 1, "#f3b6938c");
  box(0, 67, 160, 13, ink);
  box(0, 67, 160, 1, "#ffbb87");
  box(0, 0, 9, 80, ink);
  box(152, 0, 8, 80, ink);
  box(18, 32, 40, 27, ink);
  box(21, 36, 34, 18, "#563759");
  box(23, 37, 23, 2, "#b67480");
  box(58, 38, 8, 12, ink);
  box(64, 35, 4, 18, ink);
  for (let i = 0; i < 5; i++) line(34 + i, 53, 20 + i, 67, ink);
  for (let i = 0; i < 5; i++) line(34 + i, 53, 49 + i, 67, ink);
  box(27, 43, 6, 6, coral);
  return (t) => {
    for (const x of [25, 50]) {
      oval(x, 24, 12, 12, ink);
      oval(x, 24, 10, 10, "#be807e");
      oval(x, 24, 2, 2, ink);
      for (let i = 0; i < 5; i++) {
        const a = t * 1.3 + i * PI * 0.4;
        oval(r(x + cos(a) * 6), r(24 + sin(a) * 6), 2, 2, ink);
      }
    }
    for (let i = 0; i < 88; i++)
      box(68 + i, 40 - i * 0.32, 1, 8 + i * 0.6, i % 6 ? "#ffe9a369" : "#ffecb46b");
    glow(69, 44, 17, cream);
    star(p, 69, 44, 3, cream);
    for (let i = 0; i < 12; i++) p.dot(70 + ((i * 17 + t * 8) % 78), 40 + sin(t + i) * 5, cream);
    drawCat(p, 131, 68, { time: t, scale: 2 });
  };
};
const scenes: Record<ProjectId, Scene> = {
  tsukiori: studio,
  "white-sail-bay": harbor,
  lodestar: forest,
  abyss,
  "talking-bot": robot,
  "ninth-pixel": booth,
  echoes: (p) => {
    gradient(p, ["#18254a", "#4197b2", "#e1d598"]);
    lights(p, 69, cream);
    p.box(0, 70, 160, 10, ink);
    for (let i = 0; i < 12; i++) p.box(29 + i * 4, 75 - i * 2, 102 - i * 8, 6, "#15324a");
    for (const x of [8, 40, 95, 128]) {
      p.box(x - 4, 66, 26, 7, ink);
      p.box(x - 3, 66, 23, 1, "#234968");
      p.box(x, 21, 18, 50, ink);
      p.box(x + 3, 24, 3, 42, "#234968");
      p.box(x - 3, 17, 24, 5, ink);
      p.box(x - 1, 17, 20, 1, mint);
    }
    return (t) => {
      p.glow(80, 39, 24, "#91fffba8");
      star(p, 80, 39 + sin(t * 2) * 4, 6, cream);
    };
  },
};
