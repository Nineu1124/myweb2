import { light, type Phase } from "./light";
export type Pen = ReturnType<typeof pens>;
export function pens(g: CanvasRenderingContext2D) {
  const { round: r, abs, max, sqrt } = Math;
  function box(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(r(x), r(y), r(w), r(h));
  }
  const dot = (x: number, y: number, c: string) => box(x, y, 1, 1, c);
  function line(x: number, y: number, x2: number, y2: number, c: string) {
    const n = max(abs(x - x2), abs(y - y2), 1);
    for (let i = 0; i <= n; i++) dot(x + (i * (x2 - x)) / n, y + (i * (y2 - y)) / n, c);
  }
  function oval(x: number, y: number, a: number, b: number, c: string) {
    for (let j = -b; j <= b; j++) {
      const d = r(a * sqrt(1 - (j / b) ** 2));
      box(x - d, y + j, 2 * d + 1, 1, c);
    }
  }
  function glow(x: number, y: number, radius: number, c: string) {
    const grd = g.createRadialGradient(x, y, 0, x, y, radius);
    grd.addColorStop(0, c);
    grd.addColorStop(1, c.slice(0, 7) + "00");
    g.fillStyle = grd;
    g.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function sprite(x: number, y: number, rows: string[], colors: Record<string, string>, size = 1) {
    rows.forEach((row, j) =>
      [...row].forEach((k, i) => {
        if (colors[k]) box(x + i * size, y + j * size, size, size, colors[k]);
      }),
    );
  }
  return { g, box, dot, line, oval, glow, sprite };
}

// The same lakeside view fits an attic window, a contact print or a cartridge ending.
export function postcard(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  phase: Phase,
  view = 0,
) {
  const { box, dot, line, oval, g, glow } = p;
  const { sin, round: r } = Math;
  const [top, middle, bottom, gold] = light[phase],
    dark = "#161429",
    haze = phase === "day" ? "#3c7691" : phase === "night" ? "#58354f" : "#984d61";
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x, y);
  const sky = g.createLinearGradient(0, 0, 0, h * 0.84);
  sky.addColorStop(0, top);
  sky.addColorStop(0.66, middle);
  sky.addColorStop(1, bottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const night = phase === "night";
  if (night)
    for (let i = 0; i < w / 2; i++)
      dot((i * 17.8) % w, (i * i * 5.127) % (h * 0.64), i % 4 ? "#bca0ab" : "#ffefbc");
  const sx = r(w * (view === 1 ? 0.24 : 0.72)),
    sy = r(h * 0.32),
    radius = Math.max(3, r(h * 0.14));
  glow(sx, sy, h * 0.38, gold + "55");
  oval(sx, sy, radius, radius, gold);
  if (night) oval(sx + radius * 0.45, sy - radius * 0.3, radius - 1, radius - 1, "#30233f");
  for (let i = 0; i < 7; i++) {
    const u = (i * 29) % w,
      v = h * (0.2 + ((i * 13) % 8) * 0.05);
    box(u, v, w * 0.2, 1, bottom + "a8");
    box(u + 4, v - 1, w * 0.11, 1, bottom + "88");
  }
  for (let i = 0; i < w; i++) {
    const dy = h * (0.62 + 0.12 * sin(i * 0.113) + 0.047 * sin(i * 0.31) + 0.013 * sin(i * 1.33));
    box(i, dy, 1, h, haze);
    box(i, h * (0.7 + 0.066 * sin(i * 0.18 + 1) + 0.05 * sin(i * 0.31)), 1, h, "#302642");
  }
  box(0, h * 0.8, w, h * 0.21, middle);
  for (let i = 0; i < w / 4; i++)
    box(
      (i * 13.3) % w,
      h * 0.8 + ((i * 3.71) % (h * 0.2)),
      (i % 7) + 1,
      1,
      i % 4 ? dark + "aa" : gold + "88",
    );
  if (view === 1 && w < 58) {
    const z = r(h * 0.72);
    box(0, z, w, 1, dark);
    for (let i = 1; i < w; i += 6) box(i, z, 1, h - z, dark);
    box(2, z - 3, w - 4, 3, dark);
    for (let i = 3; i < w - 2; i += 3) box(i, z - 2, 1, 1, gold);
  } else if (view === 1) {
    const z = r(h * 0.72);
    box(0, z, w, 3, dark);
    for (let i = 0; i < w; i += 18) {
      box(i, z, 3, h, dark);
      line(i, z + 12, i + 12, z, dark);
    }
    const first = r((w - 56) * 0.6);
    box(first, z - 2, 56, 1, dark);
    for (let i = 0; i < 3; i++) {
      const a = first + i * 19;
      box(a, z - 9, 18, 8, dark);
      box(a + 2, z - 1, 3, 1, dark);
      box(a + 13, z - 1, 3, 1, dark);
      box(a + 1, z - 9, 16, 1, "#fb8e75");
      box(a, z - 3, 18, 1, "#d26355");
      for (let j = 0; j < 4; j++) box(a + 2 + j * 4, z - 7, 2, 3, gold);
    }
  } else if (view === 2 && w < 30) {
    box(3, 4, 3, 8, dark);
    box(2, 5, 5, 1, gold);
    oval(5, 12, 6, 1, dark);
  } else if (view === 2) {
    const a = r(w * 0.3),
      b = r(h * 0.74);
    box(a, b - 24, 7, 24, dark);
    box(a - 2, b - 22, 11, 3, gold);
    box(a - 2, b - 24, 11, 2, dark);
    box(a + 2, b - 27, 3, 4, dark);
    for (let i = 0; i < 6; i++) box(a + 9, b - 21 + i * 0.2, w * 0.6, 1, "#ffdd9820");
    oval(a, b, 20, 4, dark);
  } else {
    for (let i = 0; i < w; i++) {
      if (i % 7 === 1) {
        const v = h * (0.74 + sin(i * 0.631) * 0.09);
        box(i, v, 6, Math.max(2, h * 0.88 - v), dark);
        if (i % 3) box(i + 2, v + 2, 2, 2, gold);
      }
      if (i % 13 === 0) box(i, h * 0.875, 12, 1, dark);
    }
  }
  g.restore();
}

// Close-up for the 168 × 58 print. Keep the paws on the ledge when the cat
// leans into a pat. The smaller, animated kitten below is for distant scenes.
export function catOnLedge({ sprite, box, dot }: Pen, pet: boolean) {
  const palette = {
    "#": "#100f20",
    v: "#262039",
    t: "#59405d",
    b: "#aa6975",
    g: "#ffbd71",
    w: "#ffebac",
    p: "#ff9990",
    r: "#f45d61",
    d: "#a73350",
  };

  // Curled tail, hind legs and two slim forelegs.
  sprite(57, 34, [
    "   tttt",
    "  t###b",
    " t###v",
    " ###",
    "v##",
    "###",
    "###",
    "v##v",
    " ###t",
    " v###t",
    "  v####tt",
    "   v######tttttttttt",
    "     v###############",
    "       v#############",
    "          vvvvvvvvvvv",
  ], palette);
  sprite(74, 32, [
    "    v#########t",
    "    ###########",
    "    ###########t",
    "    ###########t",
    "    ###########t",
    "   v###########t",
    "   v###########t",
    "   ###v#####v###b",
    "  v###v#####v###t",
    "  ####v#####v####b",
    " v####v#####v####t",
    " ####v####v##v####b",
    " ####v####v##v####t",
    " v###v###vv##v####t",
    " v###v###vv##v###vt",
    "  vvv####vv###vvvt",
    "  vvv#### v###vvvv",
    "   t####v v####t",
    "   ttttv   vtttt",
  ], palette);
  sprite(67, 29, [
    "         drrrrrrrrrrrrrrp",
    "        rprrrrrrrrrrrrrrr",
    "       rrrrddddrrrrrrrddd",
    "    rrrrrdd",
    " prrrrdd",
    "  rdd",
    " dd",
  ], palette);

  const y = pet ? 9 : 10;
  sprite(72, y, [
    "  t                 b",
    "  vt               vb",
    "  ##t             v#b",
    "  #bv#           vbtb",
    "  #rtv#         vtr#b",
    "  #rrv#vtttttttv#rr#b",
    "  #rv############vr#b",
    " v##################tb",
    " v###################b",
    " ####################b",
    "v#####################b",
    "######################t",
    "######################t",
    "######################t",
    "v#####################b",
    " v###################t",
    " v##################tb",
    "  v################tb",
    "    vv###########vt",
    "      vvvvvvvvvvv",
  ], palette);
  for (const x of [76, 87]) {
    if (pet) sprite(x, y + 11, [" ww ", "w  w"], palette);
    else sprite(x, y + 10, [" ww ", "wwwg", "wggg", " ggg"], palette);
  }
  dot(83, y + 14, palette.p);
  box(81, y + 15, 2, 1, palette.t);
  box(84, y + 15, 2, 1, palette.t);
  if (pet) sprite(98, 8, [" rr  rr ", "rprrrrrr", "rrrrrrrr", " rrrrrr ", "  rrrr  ", "   rr   "], palette);
}

export function kitten(
  p: Pen,
  x: number,
  y: number,
  t: number,
  sleep = false,
  pet = false,
  scale = 1,
) {
  const { sprite, box, dot, g } = p;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const ink = "#110f20",
    rim = "#745069",
    gold = "#ffcf8c",
    pink = "#f56c67";
  for (let i = 0; i < 12; i++) {
    const d = Math.round(Math.sin(t * 2.8 - i * 0.19) * i * 0.22);
    box(5 - i, 14 - i * 0.4 + d, 2, 3, ink);
    dot(5 - i, 14 - i * 0.4 + d, i > 9 ? pink : rim);
  }
  const up = pet ? 1 : 0;
  sprite(
    0,
    sleep ? 5 : -up,
    [
      "  t           t  ",
      "  #t         t#  ",
      "  #r#########r#  ",
      " ############### ",
      "#################",
      "#################",
      "#################",
      " ################",
      "  #############  ",
      "   rrrrrrrrrrr   ",
      "   ###########   ",
      "  #############  ",
      "  #############  ",
      " ################",
      " ################",
      "   ttt    ttt    ",
    ].slice(0, sleep ? 11 : 16),
    { "#": ink, t: rim, r: pink },
  );
  const ey = sleep ? 11 : 5 - up;
  if (sleep || pet || t % 4 > 3.72) {
    for (const i of [4, 11]) {
      box(i, ey, 3, 1, gold);
      if (pet) dot(i + 1, ey - 1, gold);
    }
  } else {
    box(5, ey, 2, 2, gold);
    box(11, ey, 2, 2, gold);
  }
  dot(8, ey + 2, pink);
  if (pet) sprite(16, -4, ["rr rr", "rrrrr", "rrrrr", " rrr ", "  r  "], { r: pink });
  g.restore();
}
