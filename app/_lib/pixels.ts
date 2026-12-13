import type { Phase } from "./light";
const P = "#f6efd8",
  R = "#ff857b",
  A = "#91e5dc";
const glyphs: Record<string, string[]> = {
  n: [
    "00000000",
    "00000000",
    "00000000",
    "11011110",
    "11111111",
    "11100111",
    "11100111",
    "11100111",
    "11100111",
    "11100111",
  ],
  i: ["111", "111", "000", "111", "111", "111", "111", "111", "111", "111"],
  e: [
    "00000000",
    "00000000",
    "00000000",
    "01111110",
    "11111111",
    "11100111",
    "11111111",
    "11100000",
    "11111110",
    "01111111",
  ],
  u: [
    "00000000",
    "00000000",
    "00000000",
    "11100111",
    "11100111",
    "11100111",
    "11100111",
    "11100111",
    "11111111",
    "01111011",
  ],
};
export function paintTitle(c: HTMLCanvasElement) {
  const g = c.getContext("2d");
  if (!g) return;
  c.width = 43 * 8;
  c.height = 80;
  let ox = 0;
  for (const l of "nineu") {
    glyphs[l].forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "0") return;
        g.fillStyle = P;
        g.fillRect((ox + x) * 8, y * 8, 8, 8);
        g.fillStyle = "#d9cebd";
        for (let k = 0; k < 8; k += 4) g.fillRect((ox + x) * 8, y * 8 + k, 8, 1);
      }),
    );
    ox += glyphs[l][0].length + 2;
  }
  c.dataset.drawn = "";
}
export function paintPlanet(c: HTMLCanvasElement, id: number, phase = 0) {
  if (c.width !== 24) c.width = 24;
  if (c.height !== 18) c.height = 18;
  const g = c.getContext("2d");
  if (!g) return;
  g.clearRect(0, 0, 24, 18);
  const wave = Math.sin(phase * 2 * Math.PI);
  const drift = Math.round(wave * 3);
  const r = id === 0 ? 6 : 7;
  function put(x: number, y: number, color: string | null) {
    if (color) {
      g!.fillStyle = color;
      g!.fillRect(x, y, 1, 1);
    } else g!.clearRect(x, y, 1, 1);
  }
  for (let x = -8; x <= 8; x++)
    for (let y = -8; y <= 8; y++) {
      const d = x * x + y * y,
        lim = r * r + 1;
      if (d > lim) continue;
      const border = d > lim - 2 * r + 1;
      let k: string | null = border ? P : null;
      if (id === 0 && (x + 2 * y === -6 || (x + y < -4 && (x + y) % 2 === 0))) k = P;
      if (
        id === 1 &&
        ((x + 3 + drift) ** 2 + (y - 1) ** 2 > 31 ||
          ((x + 3 + drift) ** 2 + (y - 1) ** 2 > 22 && (x + y) % 2 === 0))
      )
        k = A;
      if (
        id === 2 &&
        (Math.abs(y + Math.round(Math.sin(x * 0.45 + phase * 2 * Math.PI))) % 4 < 2 ||
          (x > 2 && (x - y) % 2 === 0))
      )
        k = R;
      if (
        id === 3 &&
        ((x + 3 + drift) ** 2 + (y + 2) ** 2 < 6 ||
          (x - 3 + drift) ** 2 + (y - 2) ** 2 < 4 ||
          x - y > 6)
      )
        k = P;
      put(x + 11, y + 8, k);
    }
  if (id === 0)
    for (let x = -11; x <= 11; x++) {
      const y = 8 - Math.round(x * (0.42 + wave * 0.18)),
        q = Math.round(Math.sqrt(1 - (x / 11) ** 2) * 2.3);
      if (Math.abs(x) > 5) put(x + 11, y - q, P);
      put(x + 11, y + q - 1, null);
      put(x + 11, y + q, P);
      put(x + 11, y + q + 1, null);
    }
  if (id === 3)
    for (let d = -2; d <= 2; d++) {
      put(19 + d, 2, A);
      put(19, 2 + d, A);
    }
}

type LandscapeSettings = {
  width: number;
  height: number;
  top: number;
  small: boolean;
  back: boolean;
  strip: boolean;
  layered: boolean;
  phase: Phase;
};

// Keep just the last cover and the last section strip. Store detached
// bitmaps, never page elements or their animation clocks.
const landscapes = new Map<
  boolean,
  {
    key: string;
    image: HTMLCanvasElement;
    scene: ReturnType<typeof paintLandscape>;
  }
>();

export function landscape(
  c: HTMLCanvasElement,
  back: boolean,
  strip: boolean,
  layered = false,
  phase: Phase = "night",
) {
  const ctx = c.getContext("2d");
  const { clientWidth: width, clientHeight: height } = c;
  if (!ctx || !width || !height) return;
  const small = !strip && width < 700;
  const top = small ? (c.parentElement?.querySelector<HTMLElement>(".center")?.offsetTop ?? 80) : 0;
  const settings = { width, height, top, small, back, strip, layered, phase };
  const key = JSON.stringify(settings);
  let cached = landscapes.get(strip);
  if (cached?.key !== key) {
    const image = document.createElement("canvas");
    const pen = image.getContext("2d");
    const scene = paintLandscape(pen ?? ctx, settings);
    if (!pen) return scene;
    cached = { key, image, scene };
    landscapes.set(strip, cached);
  }
  c.width = cached.image.width;
  c.height = cached.image.height;
  ctx.drawImage(cached.image, 0, 0);
  return cached.scene;
}

// Original low-resolution landscape. Seeded so the stars stay put across cuts.
function paintLandscape(
  ctx: CanvasRenderingContext2D,
  { width, height, top, small, back, strip, layered, phase }: LandscapeSettings,
) {
  const step = small ? 2 : Math.max(2, Math.round(width / 500));
  const w = (ctx.canvas.width = Math.round(width / step)),
    h = (ctx.canvas.height = Math.min(1000, Math.round(height / step)));
  const daylit = phase !== "night" && !back;
  const pal = daylit
    ? {
        dawn: [
          "#100e21",
          "#292645",
          "#49416b",
          "#755885",
          "#ad7993",
          "#e39494",
          "#ffb294",
          "#ffd5a4",
          "#fff0ce",
        ],
        day: [
          "#091526",
          "#122c43",
          "#244963",
          "#35607c",
          "#477e96",
          "#72aab5",
          "#9bdbd4",
          "#ffd889",
          "#fff2ca",
        ],
        dusk: [
          "#130f22",
          "#2e203e",
          "#542c47",
          "#894153",
          "#b35451",
          "#ed735a",
          "#ff996b",
          "#ffb77a",
          "#fff0bd",
        ],
      }[phase]
    : back
      ? [
          "#070e16",
          "#0c1f27",
          "#13333c",
          "#245058",
          "#346d75",
          "#509890",
          "#79c4b9",
          "#91e5dc",
          "#ddf2da",
        ]
      : [
          "#0b0a13",
          "#1c1b2b",
          "#32283e",
          "#50374b",
          "#81505b",
          "#af6968",
          "#dd8880",
          "#ffb391",
          "#f8e7c6",
        ];
  const [ink, deep, slate, violet, mist, rose, berry, sun, milk] = pal;
  let s = 1124;
  const rand = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const { round: f, abs, min, max, sin, cos, sqrt } = Math;
  let brush = ctx;
  function dot(x: number, y: number, col: string | CanvasGradient, a = 1, b = 1) {
    brush.fillStyle = col;
    brush.fillRect(f(x), f(y), f(a), f(b));
  }
  function line(x1: number, y1: number, x2: number, y2: number, col: string) {
    const n = max(1, f(max(abs(x2 - x1), abs(y2 - y1))));
    for (let i = 0; i <= n; i++) dot(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, col);
  }
  function star(x: number, y: number, n: number, color: string) {
    line(x - n, y, x + n, y, color);
    line(x, y - n - 1, x, y + n + 1, color);
    if (n > 2) {
      dot(x - 1, y - 1, color, 3, 3);
      dot(x, y, milk);
    }
  }
  const hor = f(h * (small ? 0.87 : 0.84)),
    cx = f(w / 2);
  const fade = ctx.createLinearGradient(0, hor - h * 0.3, 0, hor + 20);
  fade.addColorStop(0, slate + "00");
  fade.addColorStop(0.72, violet + "5c");
  fade.addColorStop(1, rose + "9a");
  dot(0, 0, fade, w, h);
  for (let i = 0; i < (w * h) / 185; i++) {
    const x = f(rand() * w),
      y = f(rand() * hor);
    if (abs(cx - x) < (small ? 72 : 82) && y > h * 0.08 && y < h * 0.72) continue;
    const a = rand();
    if (daylit) {
      if (a > 0.984) rand();
      if (a > 0.91) dot(x, y, (a > 0.995 ? milk : berry) + "66");
      continue;
    }
    if (a > 0.984) star(x, y, rand() * 2 + 1, a > 0.992 ? milk : berry);
    else dot(x, y, a > 0.9 ? sun : a > 0.73 ? mist : a > 0.49 ? violet : slate);
  }
  // Thin crescent with a stippled penumbra and streaks of cloud.
  const r = small ? (h < 355 ? 9 : 14) : f(min(w * 0.082, h * 0.148)),
    mx = small ? cx : f(0.155 * w),
    my = small ? max(20, f((top / step) * 0.53)) : f(h * 0.37);
  if (daylit) {
    const glow = ctx.createRadialGradient(mx, my, r * 0.7, mx, my, r * 1.95);
    glow.addColorStop(0, sun + "68");
    glow.addColorStop(1, sun + "00");
    dot(mx - 2 * r, my - 2 * r, glow, 4 * r + 1, 4 * r + 1);
    for (let x = 1; x <= 3; x++)
      for (let a = 0; a < 360; a += 2) {
        if ((a / 2 + x) % 3 === 1) continue;
        const radius = r * (1 + x * 0.075);
        dot(
          mx + cos((a * Math.PI) / 180) * radius,
          my + sin((a * Math.PI) / 180) * radius,
          sun + (x === 1 ? "70" : "33"),
        );
      }
  }
  if (back) {
    for (let x = 12; x < w; x += 18)
      for (let y = 8; y < hor; y += 18) {
        if (abs(x - cx) > 87 || y < hor * 0.12) {
          dot(x - 1, y, slate, 3);
          dot(x, y - 1, slate, 1, 3);
        }
      }
    for (let i = 0; i < 360; i += 3)
      dot(mx + cos((i * Math.PI) / 180) * r * 1.19, my + sin((i * Math.PI) / 180) * r * 1.19, A);
    line(mx - 1.45 * r, my, mx + 1.45 * r, my, rose);
    line(mx, my - 1.46 * r, mx, my + 1.46 * r, rose);
  }
  for (let x = -r; x <= r; x++)
    for (let y = -r; y <= r; y++) {
      const d = sqrt(x * x + y * y) / r,
        inside = sqrt((x / r - 0.38) ** 2 + (y / r + 0.26) ** 2);
      if (d > 1) continue;
      const had = (x + y) % 2 === 0;
      if (daylit) {
        const k = y / r;
        let light = k < -0.12 ? milk : k < 0.35 ? sun : k < 0.65 ? berry : rose;
        if (k > -0.12 && k < 0.35 && had && k < 0.04) light = milk;
        if (k > 0.32 && y % 5 === 0) light = sun;
        dot(mx + x, my + y, d > 0.97 ? milk : light);
        continue;
      }
      const v = inside > 0.88 ? 1 : inside > 0.77 && had ? 0.7 : inside > 0.71 && had ? 0.38 : 0;
      if (v > 0) {
        let col =
          y / r > 0.67
            ? had
              ? berry
              : rose
            : y / r > 0.29
              ? had
                ? sun
                : berry
              : y / r > -0.2
                ? sun
                : milk;
        if (d > 0.97) col = milk;
        if (v < 1) col = v > 0.5 ? rose : violet;
        dot(mx + x, my + y, col);
      } else if (back && d > 0.965) dot(mx + x, my + y, mist);
    }
  // The cover exporter flattens these layers, the live display keeps them movable.
  const lights: [number, number, number, string][] = [];
  function light(x: number, y: number, n: number, color: string) {
    if (layered) lights.push([f(x), f(y), n, color]);
    else star(x, y, n, color);
  }
  if (!daylit) light(mx + r * 0.52, my - r * 0.19, small ? 1 : 3, milk);
  if (!small) {
    light(0.083 * w, 0.21 * h, 2, sun);
    light(0.928 * w, 0.34 * h, 2, sun);
    light(0.886 * w, 0.195 * h, 3, milk);
    light(0.241 * w, 0.204 * h, 2, milk);
  }
  function cloud(x: number, y: number, len: number, thick: number, color: string, edge: string) {
    for (let i = 0; i < len; i++) {
      const t = i / len,
        o = Math.sin(t * 3.14);
      let dy = f(
        thick *
          o *
          (0.42 + 0.18 * sin(17 * t) + 0.13 * cos(30 * t) + 0.18 * sin(8 * t) + 0.07 * sin(54 * t)),
      );
      if (dy < 1) continue;
      if ((i >> 1) % 6 === 2 && dy > 3) dy++;
      dot(x + i, y - dy, color, 1, dy);
      if (dy > 2 && i < len * 0.86) dot(x + i, y - dy, edge);
    }
    for (let j = 0; j < 5; j++)
      dot(x - 6 + rand() * len, y + rand() * 5, edge, f(rand() * len * 0.32));
  }
  let clouds: HTMLCanvasElement | undefined;
  if (!small && !strip && w * step >= 1120) {
    if (layered) {
      const layer = document.createElement("canvas");
      // Leave room for the cloud bank to drift in from beyond the right edge.
      layer.width = w + 24;
      layer.height = h;
      const pen = layer.getContext("2d");
      if (pen) {
        clouds = layer;
        brush = pen;
      }
    }
    if (daylit) {
      cloud(w * 0.018, h * 0.245, w * 0.14, 9, mist, berry);
      cloud(w * 0.755, h * 0.265, w * 0.24, 13, mist, berry);
      cloud(w * 0.816, h * 0.284, w * 0.22, 6, rose, sun);
      cloud(mx - r * 1.18, my + r * 0.45, r * 2.65, 7, rose, berry);
    }
    cloud(mx - r - 24, my + r * 0.57, r * 3.1, 10, slate, violet);
    cloud(mx - r * 0.04, my + r * 0.73, r * 2.1, 8, slate, mist);
    cloud(w * 0.69, h * 0.48, w * 0.34, 18, slate, violet);
    cloud(w * 0.87, h * 0.43, w * 0.14, 9, slate, mist);
    brush = ctx;
  }
  for (let i = 0; i < 12; i++) {
    const x = rand() * w;
    if (abs(x - cx) < w * 0.2 || (x < cx ? x + 55 > cx - 82 : x - 42 < cx + 82)) continue;
    cloud(
      x - 40,
      hor - 9 - rand() * h * 0.18,
      30 + rand() * 60,
      rand() * 12 + 5,
      slate,
      rand() > 0.4 ? violet : mist,
    );
  }
  // Ridges, reservoir and mirrored highlights.
  dot(0, hor, slate, w, h - hor);
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < w; x++) {
      const edge = Math.pow(abs(x / w - 0.5) * 2, 1.55),
        m = edge * (small ? 0.56 : 1);
      const slope =
        0.45 +
        0.23 * cos(x * 0.07 + j * 16) +
        0.17 * sin(x * 0.115 + j * 12) +
        0.09 * sin(0.27 * x) +
        0.036 * sin(0.83 * x);
      const y = f(
        hor + j * 8 - (h * (0.032 + 0.19 * m) * slope + h * m * (0.095 - j * 0.014) + rand() * 1.4),
      );
      dot(x, y, [violet, slate, deep][j], 1, hor + 1 - y + j * 8);
      if (rand() > 0.25) dot(x, y, [rose, mist, violet][j]);
      if (rand() > 0.58) dot(x, y + 2, [mist, violet, slate][j], 1, rand() * 3);
      if (j === 1 && rand() > 0.96) dot(x, y + 2, berry, 2);
    }
  }
  for (let i = 0; i < w * 0.92; i++) {
    const x = rand() * w,
      y = f(hor + rand() * h * 0.16);
    dot(x, y, rand() > 0.95 ? rose : rand() > 0.58 ? violet : deep, rand() * 10);
  }
  function pine(x: number, y: number, n: number, col: string) {
    dot(x, y - n, col, 1, n);
    for (let i = 2; i < n - 1; i++) {
      const half = f(i * 0.22 * (i % 4 === 0 ? 0.5 : 1));
      dot(x - half, y - n + i, col, half * 2 + 1);
    }
  }
  const ground = (x: number) =>
    f(
      h * (small ? 0.933 : 0.962) -
        h * (small ? 0.078 : 0.214) * Math.pow(abs(((x - cx) / w) * 2), 1.3) +
        sin(x * 0.045) * 3 +
        sin(x * 0.125) * 1.5,
    );
  for (let x = 0; x < w; x++) {
    const y = ground(x) + f(rand() * 3);
    dot(x, y, ink, 1, h - y);
    dot(x, y, slate, 1, rand() * 2 + 1);
    if (rand() > 0.55 && abs(x / w - 0.5) > 0.16)
      pine(x, y + 2, f(3 + rand() * (small ? 8 : 17)), ink);
  }
  // Hand plotted observatory with a split shutter, an aerial and tiny windows.
  function observatory(ox: number, oy: number, scale: number) {
    const pt = (x: number, y: number, k: string, a = 1, b = 1) =>
      dot(ox + x * scale, oy + y * scale, k, max(1, a * scale), max(1, b * scale));
    const ln = (x: number, y: number, z: number, v: number, k: string) =>
      line(ox + x * scale, oy + y * scale, ox + z * scale, oy + v * scale, k);
    // Fill down to the bottom, like the foreground ridge. The projecting wing
    // and the main block must meet solid rock even on very wide screens.
    const wing = f(ox - 46 * scale);
    const base = f(oy - 9 * scale) + f(26 * scale);
    const rock = (x: number) => {
      const d = max(0, (wing - x) / scale - 5);
      const ledge = base - 2 + f(scale * (2 * Math.floor(d / 4) + (d * d) / 41 + sin(d) * 1.25));
      return min(ground(x) + 3, ledge);
    };
    for (let x = wing - f(38 * scale); x <= f(ox + 42 * scale); x++) {
      const y = rock(x);
      dot(x, y, ink, 1, h - y);
      if (x < wing && y < ground(x)) {
        dot(x, y, deep, 1, 1 + f(scale * 2));
        if ((wing - x) % 7 < 4) dot(x, y, slate);
      }
    }
    // Root each pine on the new terrain, including on narrow landscape tablets.
    for (const [offset, height] of [
      [8, 9],
      [16, 16],
      [22, 8],
    ]) {
      const x = wing - f(offset * scale);
      pine(x, rock(x) + 2, f(height * scale), ink);
    }
    pt(-32, -18, ink, 68, 47);
    pt(-28, -23, ink, 59, 8);
    pt(-29, -20, slate, 56, 2);
    for (let x = -24; x <= 24; x++) {
      const dy = f(sqrt(24 ** 2 - x ** 2));
      for (let y = 0; y <= dy; y++) {
        const m = x - y * 0.28;
        let col =
          m < -22 ? sun : m < -16 ? rose : m < -8 ? mist : m < 0 ? violet : m < 10 ? slate : deep;
        if ((x + y) % 2 === 0 && m < 0 && m > -15) col = m < -10 ? rose : mist;
        if (m < -4 && m > -10) col = ink;
        if (y === dy && x < 7) col = sun;
        if (y % 6 === 1 && x > 0) col = deep;
        pt(x, -24 - y, col);
      }
    }
    pt(-25, -24, ink, 52, 2);
    pt(-26, -22, rose, 41, 1);
    pt(-31, -18, mist, 51, 1);
    pt(-27, -17, slate, 7, 17);
    pt(-26, -17, mist, 2, 20);
    for (let i = 0; i < 8; i++) {
      pt(-22 + i * 6, -14, deep, 4, 8);
      pt(-22 + i * 6, -13, i % 3 ? sun : rose, 3, 4);
    }
    pt(-46, -9, ink, 30, 26);
    pt(-46, -9, rose, 25, 1);
    pt(-43, -6, sun, 6, 3);
    pt(-34, -6, berry, 3, 3);
    ln(29, -17, 36, -68, mist);
    ln(42, -12, 36, -68, slate);
    ln(36, -26, 36, -76, rose);
    for (let i = 0; i < 5; i++) {
      ln(31 + i, -26 - 7 * i, 40 - i, -33 - 7 * i, slate);
      ln(40 - i, -26 - 7 * i, 31 + i, -33 - 7 * i, slate);
    }
    ln(29, -62, 42, -62, mist);
    ln(31, -57, 40, -57, rose);
    pt(35, -77, R, 3, 3);
    for (let i = 0; i < 4; i++) ln(24, -18 + i * 2, 47, -18 + i * 2, deep);
    if (back) {
      ln(-36, -24, -4, -80, rose);
      ln(-27, -24, 5, -80, rose);
      ln(-37, -53, 33, -53, A);
      ln(-32, -56, -32, 8, A);
      for (let i = 0; i < 4; i++) pt(-36 + i * 4, -57, R, 2, 2);
    }
  }
  const towerX = f(w * (small ? 0.815 : 0.86));
  const towerY = ground(towerX) - (small ? 4 : 12);
  const scale = strip
    ? min(w / 370, h / 142)
    : small
      ? h < 355
        ? 0.45
        : 0.59
      : min(w / 460, h / 280);
  observatory(towerX, towerY, scale);
  // Telegraph lines droop between poles on the opposite shore.
  let last = [-5, ground(0) - (small ? 32 : 72)];
  let perch = last;
  for (const [portion, ht] of [
    [0.084, 64],
    [0.197, 37],
    [0.277, 22],
    [0.339, 12],
  ]) {
    const x = f(w * portion),
      b = ground(x) + 4,
      y = f(b - ht * (small ? 0.44 : min(w / 500, h / 310)));
    const k = small ? 1 : 2;
    dot(x, y, ink, k, b - y);
    dot(x - 4 * k, y + 2, ink, 9 * k, k);
    dot(x - 3 * k, y + 6, ink, 7 * k, k);
    dot(x, y, berry);
    for (let t = 0; t < 2; t++) {
      const a = last[0],
        n = x - a;
      for (let i = 0; i < n; i++)
        dot(
          i + a,
          last[1] +
            ((y - last[1]) * i) / n +
            2 +
            4 * t +
            sin((Math.PI * i) / n) * n * (t ? 0.14 : 0.18),
          ink,
        );
    }
    last = [x, y];
    if (portion === 0.084) perch = [x, y + 2];
  }
  if (back) {
    for (const x of [w * 0.07, w * 0.93])
      for (const y of [h * 0.155, h * 0.81]) {
        line(x - 5, y, x + 5, y, R);
        line(x, y - 5, x, y + 5, R);
      }
  }
  return {
    w,
    h,
    pal,
    small,
    strip,
    back,
    lights,
    daylit,
    phase,
    clouds,
    mx,
    my,
    r,
    hor,
    ground,
    perch,
    towerX,
    towerY,
    scale,
    left: (100 * mx) / w,
    top: (100 * my) / h,
    size: Math.max(44, ((2 * r + 1) * width) / w),
  };
}
