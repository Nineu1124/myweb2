// The film is drawn directly on a 300 × 120 grid. Frame 0 doubles as
// the negative on the cutting table. Each third can slip independently.
const width = 300,
  height = 120;
export const shifts = [0, 24, -24];
export function paintFrame(
  view: HTMLCanvasElement,
  offsets: readonly number[],
  scene: number,
  proof: boolean,
) {
  const screen = view.getContext("2d");
  if (!screen) return;
  const image = document.createElement("canvas");
  image.width = width;
  image.height = height;
  const ctx = image.getContext("2d")!;
  const palette = proof
    ? [
        "#070c14",
        "#0b1824",
        "#142c38",
        "#1b4151",
        "#255568",
        "#32768b",
        "#52abae",
        "#82d4c8",
        "#f2ebcc",
        "#ff776f",
      ]
    : [
        "#0d0b15",
        "#1d1929",
        "#392438",
        "#563043",
        "#824052",
        "#a8575d",
        "#e5806d",
        "#ffc18c",
        "#ffefca",
        "#ff5c62",
      ];
  const { abs, sin, cos, round, sqrt } = Math;
  let seed = 1124;
  const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const px = (x: number, y: number, k: number, w = 1, h = 1) => {
    ctx.fillStyle = palette[k];
    ctx.fillRect(round(x), round(y), round(w), round(h));
  };
  function ray(x: number, y: number, u: number, v: number, k: number) {
    const n = Math.max(abs(u - x), abs(v - y), 1);
    for (let i = 0; i <= n; i++) px(x + ((u - x) * i) / n, y + ((v - y) * i) / n, k);
  }
  function disk(x: number, y: number, r: number, k: number) {
    for (let i = -r; i <= r; i++) {
      const d = round(sqrt(r * r - i * i));
      px(x - d, y + i, k, 2 * d + 1);
    }
  }
  function wheel(x: number, y: number, r: number, t = 0) {
    disk(x, y, r, 0);
    disk(x, y, r - 1, 6);
    disk(x + 1, y + 1, r - 2, 4);
    disk(x, y, r - 3, 3);
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 + scene * 0.23 + (t * 8) / r;
      const dx = cos(angle) * r * 0.56,
        dy = sin(angle) * r * 0.56;
      disk(x + dx, y + dy + 1, round(r * 0.2), 6);
      disk(x + dx, y + dy, round(r * 0.2), 0);
    }
    disk(x, y, 3, 0);
    disk(x, y, 1, 8);
  }
  // Theatre walls, tall pleats and wooden stage.
  px(0, 0, 1, width, height);
  for (let x = 0; x < width; x++) {
    const curtain = sin(x * 0.42) * 0.5 + sin(x * 0.16) * 0.3;
    const edge = abs(x - 149) / 150;
    const m = round((curtain + 0.8) * 2 + 1.8 * edge);
    px(x, 0, Math.min(5, m), 1, 99);
    const drop = round(5 + 11 * abs(sin(x * 0.044)) ** 0.4);
    px(x, 0, 2, 1, drop);
    px(x, drop, 5);
    px(x, drop + 1, 0, 1, 2);
    for (let y = drop + 3; y < 99; y++) if (rnd() < 0.42 * (1 - edge) + 0.08) px(x, y, 1);
  }
  px(0, 98, 0, 300, 22);
  px(0, 99, 5, 300);
  px(0, 102, 2, 300, 8);
  for (let x = -130; x < 300; x += 22) ray(150 + x, 102, 150 + x * 1.5, 119, 0);
  for (let i = 0; i < 48; i++) px(rnd() * 300, 103 + rnd() * 6, 3, 4 + rnd() * 11);
  // A screen within the screen, beyond it a hill and a single open door.
  px(179, 15, 0, 103, 81);
  px(182, 18, 7, 97, 75);
  px(184, 20, 1, 93, 71);
  if (scene !== 4) {
    for (let y = 21; y < 90; y++)
      for (let x = 185; x < 276; x++) {
        const level = 2 + (y - 21) / 15;
        px(x, y, Math.floor(level) + Number((x + y) % 2 === 0 && rnd() < level % 1));
      }
    for (let i = 0; i < 57; i++) px(187 + rnd() * 85, 22 + rnd() * 39, rnd() < 0.85 ? 6 : 8);
    disk(248, 42, 13, 8);
    if (scene < 2) disk(253, 39, 12, 3);
    else {
      disk(248, 42, 6, 9);
      disk(247, 42, 4, 0);
      px(245, 40, 8, 2, 2);
    }
    for (let i = 0; i < 3; i++)
      for (let x = 185; x < 276; x++) {
        const y = round(63 + i * 10 + sin(x * 0.13 + i * 2) * 5 + sin(x * 0.31) * 2 + rnd() * 2);
        px(x, y, 3 - i, 1, 90 - y);
        if (rnd() > 0.4) px(x, y, 5 - i);
      }
    px(218, 60, 0, 15, 24);
    px(220, 62, scene === 3 ? 8 : 4, 11, 21);
    if (scene !== 3) {
      px(221, 63, 0, 9, 20);
      px(228, 73, 7);
    } else {
      ray(220, 83, 212, 89, 7);
      ray(230, 83, 246, 89, 7);
    }
  }
  if (scene !== 4) {
    // A triangular, dithered beam. Its edges line up when all strips match.
    for (let x = 86; x < 185; x++) {
      const spread = 4 + (x - 86) * 0.306;
      for (let y = 0; y < 99; y++) {
        const d = abs(y - 55) / spread;
        if (d > 1) continue;
        let ink = 7 - (x - 86) / 26 - d * 0.8;
        if (d > 0.966) ink = 7;
        else if (d > 0.9) ink += 0.55;
        const level = Math.floor(ink);
        px(x, y, level + Number((x + y) % 2 === 0 || rnd() < ink - level));
      }
    }
    for (let i = 0; i < 84; i++) {
      const x = 90 + rnd() * 92;
      const y = 55 + (rnd() - 0.5) * (7 + (x - 86) * 0.58);
      px(x, y, rnd() > 0.25 ? 7 : 8);
    }
  }
  // Projector: dual spools, lens, motor, perforated ribbon and table.
  px(13, 81, 0, 83, 8);
  px(13, 81, 6, 83, 2);
  for (const x of [19, 83]) {
    px(x, 88, 0, 7, 21);
    px(x + 1, 89, 4, 2, 18);
  }
  px(24, 44, 0, 54, 37);
  px(26, 46, 5, 49, 32);
  px(27, 48, 2, 47, 29);
  px(74, 52, 0, 14, 13);
  px(75, 53, 5, 11, 2);
  px(83, 48, 0, 7, 17);
  px(85, 50, 6, 3, 13);
  px(88, 50, scene === 4 ? 3 : 8, 2, 13);
  for (let j = 0; j < 5; j++) px(31, 54 + j * 4, 0, 12, 2);
  px(50, 52, 0, 19, 17);
  px(52, 54, 4, 15, 13);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++) if (i + j < 4) px(54 + i * 4, 55 + j * 4, 8, 3, 3);
  px(51, 72, scene === 4 ? 3 : 9, 5, 2);
  px(61, 72, 6, 8, 1);
  ray(36, 32, 46, 46, 0);
  ray(68, 32, 62, 46, 0);
  for (let i = 0; i < 24; i++) {
    const y = 88 + sin(i * 0.55) * 4;
    px(i * 4 + 92, y, 0, 4, 6);
    px(i * 4 + 92, y + 1, 5, 2, 1);
  }
  // The runaway pixel. It never shares the ninth socket with another red dot.
  function actor(x: number, y: number) {
    px(x - 6, y - 6, 0, 13, 13);
    px(x - 5, y - 5, 9, 11, 11);
    px(x - 5, y - 5, 7, 10);
    px(x - 2, y - 2, 0, 2, 4);
    px(x + 3, y - 2, 0, 2, 4);
    px(x - 4, y + 6, 0, 2, 4);
    px(x + 3, y + 6, 0, 2, 4);
    px(x - 5, y + 9, 8, 3);
    px(x + 3, y + 9, 8, 3);
  }
  if (scene === 0 && offsets.every((n) => n === 0)) actor(132, 54);
  if (scene === 1) {
    actor(164, 73);
    px(133, 51, 7, 2, 2);
    px(144, 62, 8, 2, 2);
  }
  if (scene === 2) actor(208, 71);
  if (scene === 3) actor(226, 72);
  if (scene === 4) {
    px(226, 49, 9, 9, 9);
    for (let i = 0; i < 100; i++) px(20 + rnd() * 260, 8 + rnd() * 84, 2);
    actor(150, 93);
  }
  function project(t: number) {
    // Each wheel overpaints its own previous exposure on the cached negative.
    wheel(36, 30, 17, t);
    wheel(69, 31, 15, t);
    for (let i = 0; i < 3; i++) {
      const x = i * 100,
        offset = shifts[offsets[i]];
      for (const y of [offset, offset - 120, offset + 120])
        screen!.drawImage(image, x, 0, 100, 120, x, y, 100, 120);
    }
    if (scene === 4) return;
    // The floating dust follows the same strip displacement as the beam.
    screen!.fillStyle = palette[8];
    for (let i = 0; i < 17; i++) {
      const x = round(93 + ((i * 27.5 + t * 4) % 89));
      const y = 55 + round(sin(0.69 * t + i * 5) * (x - 86) * 0.25);
      if (scene === 0 && abs(x - 132) < 8 && abs(y - 55) < 10) continue;
      if (scene === 1 && abs(x - 164) < 8 && y > 65) continue;
      screen!.globalAlpha = (0.5 + 0.5 * cos(i * 6.9 + t * 1.4)) ** 2;
      screen!.fillRect(x, y + shifts[Math.floor(x / 100)], 1, 1);
    }
    screen!.globalAlpha = 1;
  }
  project(0);
  return project;
}
