import { pens, type Pen } from "./art";
import { catColors, catPortrait } from "./cat";
import type { SectionId } from "./site-content";

// One 20 × 18 tile per section. The ink outline stays visible on the cream selection.
const ink = "#171426",
  paper = "#fff1cf",
  gold = "#ffc46c",
  coral = "#ff786d",
  mint = "#92e7da";
const colors = {
  "#": ink,
  w: paper,
  g: gold,
  r: coral,
  a: mint,
  s: "#517790",
  v: "#433550",
  b: "#b14859",
  p: "#ffb29b",
  t: "#cb936c",
};

const cartridge = [
  "..############..",
  ".#wwwwwwwwwwww#.",
  "#waaaaaaaaaaaas#",
  "#a############s#",
  "#a#pppppppppp#s#",
  "#a#rrrrrrrrrr#s#",
  "#a#rrrrrrrrrr#s#",
  "#a#rrrrrrrrrr#s#",
  "#a#rrrrrrrrrr#s#",
  "#a#bbbbbbbbbb#s#",
  "#a############s#",
  "#asaaaaaaaaaaas#",
  ".#ssssssssssss#.",
  ".##gg#gg#gg#gg#.",
  ".##tt#tt#tt#tt#.",
  "..############..",
];

const notebook = [
  "...######..######...",
  "..#wwwwww##wwwwww#..",
  ".##wwwwwwttwwwwww##.",
  "#r#wwwwwwttwwwwww#r#",
  "#r#wwwwwwttwwwwww#r#",
  "#r#wwwwwwttwwwwww#r#",
  "#r#wwwwwwttwwwwww#r#",
  "#r#wwwwwwttwwwwww#r#",
  "#r#wwwwwwttwwwwww#r#",
  "#r#wwwwwwttwwwwww#r#",
  "#r#ttttttwwtttttt#r#",
  "#rr######tt######rr#",
  "#bbbbbbbb##bbbbbbbb#",
  ".########..########.",
];

const envelope = [
  ".################.",
  "#wwwwwwwwwwwwwwww#",
  "#aswwwwwwwwwwwwsa#",
  "#aa##wwwwwwww##aa#",
  "#aaaa##wwww##aaaa#",
  "#aaaaaa####aaaaaa#",
  "#aaaaassssssaaaaa#",
  "#aaaasswwwwssaaaa#",
  "#aasswwwwwwwwssaa#",
  "#sswwwwwwwwwwwwss#",
  "#wwwwwwwwwwwwwwww#",
  "#tttttttttttttttt#",
  ".################.",
];

const seal = [".##..##.", "#pp##rr#", "#prrrrr#", ".#rrrb#.", "..#rb#..", "...##..."];

function tape({ sprite, box }: Pen, step: number) {
  const y = step === 0 ? 1 : step < 4 ? 0 : step < 7 ? 2 : 1;
  sprite(2, y, cartridge, colors);
  // The play mark moves one notch as the cartridge clicks into place.
  const x = step >= 4 && step <= 8 ? 9 : 8;
  box(x, y + 4, 2, 5, ink);
  box(x + 2, y + 5, 2, 3, ink);
  box(x + 4, y + 6, 1, 1, ink);
  if (step > 0 && step < 10) box(5 + step, y + 1, 2, 1, "#fff");
}

function portrait({ sprite, box }: Pen, step: number) {
  const y = step > 6 && step < 10 ? 0 : 1;
  sprite(2, y, catPortrait, { ...catColors, w: mint });
  if (step >= 3 && step <= 5) {
    for (const x of [7, 12]) {
      box(x, y + 6, 2, 3, ink);
      box(x, y + 8, 2, 1, gold);
    }
  }
}

function journal({ sprite, box, dot }: Pen, step: number) {
  sprite(0, 2, notebook, colors);
  for (const x of [4, 12]) {
    box(x, 6, 4, 1, colors.v);
    box(x, 8, 3, 1, colors.v);
  }
  box(13, 2, 2, 4, coral);
  dot(13, 6, colors.b);
  if (!step || step > 10) return;
  // Turn one leaf around the spine. Keep the far edge on whole pixels.
  const angle = (step * Math.PI) / 11;
  const edge = Math.round(7 * Math.cos(angle));
  const rise = Math.round(3 * Math.sin(angle));
  for (let dx = 0; dx <= Math.abs(edge); dx++) {
    const x = (edge > 0 ? 10 : 9) + Math.sign(edge) * dx;
    const y = 3 - Math.round((rise * dx) / Math.max(1, Math.abs(edge)));
    box(x, y, 1, 11, dx === Math.abs(edge) ? colors.v : paper);
    dot(x, y, colors.t);
  }
}

function letter({ sprite, box }: Pen, step: number) {
  const lift = Math.round(3 * Math.sin((Math.PI * step) / 12));
  sprite(1, 3, envelope, colors);
  sprite(6, 7 - lift, seal, colors);
  if (lift === 3) {
    box(4, 3, 1, 2, gold);
    box(15, 3, 1, 2, gold);
  }
}

const icons: Record<SectionId, (pen: Pen, step: number) => void> = {
  projects: tape,
  about: portrait,
  notes: journal,
  contact: letter,
};

export function paintSectionIcon(canvas: HTMLCanvasElement, section: SectionId, step = 0) {
  const g = canvas.getContext("2d");
  if (!g) return;
  g.clearRect(0, 0, canvas.width, canvas.height);
  icons[section](pens(g), step);
}
