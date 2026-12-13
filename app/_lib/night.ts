import { pens } from "./art";
import { catColors, tinyCat } from "./cat";
import type { landscape } from "./pixels";

type Night = NonNullable<ReturnType<typeof landscape>>;
const { round, sin, cos, max, min, PI } = Math;
const tau = 2 * PI;

// Only the moving ink goes on this canvas. The grain, mountains, sky and
// building underneath are rasterized once per layout or change of side.
export function nightPainter(canvas: HTMLCanvasElement, night: Night, hour: number) {
  const { w, h, pal, lights, clouds, small, strip, back, mx, my, r, hor, ground } = night;
  const { towerX, towerY, scale, perch } = night;
  const [ink, deep, , violet, mist, rose, berry, sun, milk] = pal;
  const lamp = back ? sun : "#ff746f";
  const g = canvas.getContext("2d")!;
  const pen = pens(g);
  canvas.width = w;
  canvas.height = h;
  const pixel = (x: number, y: number, color: string, width = 1, height = 1) => {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), round(width), round(height));
  };
  function glint(x: number, y: number, size: number, color: string, intensity: number) {
    const a = round(size * intensity);
    g.globalAlpha = 0.42 + intensity * 0.58;
    pixel(x - a, y, color, 2 * a + 1);
    pixel(x, y - a - 1, color, 1, 2 * a + 3);
    if (a >= 3) pixel(x - 1, y - 1, color, 3, 3);
    if (a >= 2) pixel(x, y, milk);
    g.globalAlpha = 1;
  }

  function sky(t: number) {
    for (const [i, [x, y, n, color]] of lights.entries()) {
      const wave = cos(t * (1.7 + i * 0.22) + 4.1 * i);
      glint(x, y, n, color, 0.68 + 0.32 * wave);
    }
    // A few small pinpricks come into focus at different depths.
    if (!strip && !night.daylit) {
      for (let i = 0; i < 22; i++) {
        const q = sin(t * (1.1 + (i % 4) * 0.29) + i * 8.3);
        if (q < 0.36) continue;
        const offset = (0.045 + ((i * 0.137) % (small ? 0.04 : 0.24))) * w;
        const x = i % 2 ? offset : w - offset;
        const y = (0.135 + ((i * 0.383) % 0.48)) * h;
        if (small && y > my + r) continue;
        if (Math.hypot(x - mx, y - my) < r * 1.1) continue;
        glint(x, y, 1, i % 3 ? sun : milk, (q - 0.36) / 0.64);
      }
    }
    if (back) {
      // Two illuminated graduations travel around the printed lunar dial.
      for (let i = 0; i < 2; i++) {
        const angle = t * 0.48 + PI * i;
        for (let k = -4; k <= 4; k++) {
          const d = 1.19 * r + k * (small ? 0.48 : 1);
          pixel(mx + d * cos(angle), my + d * sin(angle), i ? berry : milk);
        }
        pixel(mx + r * 1.19 * cos(angle) - 1, my + r * 1.19 * sin(angle) - 1, sun, 3, 3);
      }
    } else if (night.daylit && !strip) {
      // Keep at least a wingspan between silhouettes, including on phones.
      const left = small ? 6 : w * 0.71;
      const span = (small ? mx - r - 7 : w - 6) - left;
      const count = min(4, Math.floor(span / 13));
      for (let i = 0; i < count; i++) {
        const p = (t / 24 + i * max(0.08, 13 / span)) % 1;
        const x = left + span * p;
        const y = (small ? my : h * 0.34) + round((small ? 3 : 8) * sin(i * 2 + p * 6));
        const wing = round(1.65 * sin(t * 5 + i * 2));
        g.globalAlpha = Math.min(1, p * 9, (1 - p) * 10);
        pixel(x, y, ink, 2);
        for (const j of [-1, 1]) {
          pixel(x + j * 2, y + round(wing / 2), ink, 2);
          pixel(x + j * 4, y + wing, ink, 2);
        }
      }
      g.globalAlpha = 1;
    } else if (!strip) {
      const phase = (t % 17) - 1.35;
      if (phase > 0 && phase < 1.8) {
        // A stepped tail fades in place after the head has gone.
        const travel = small ? 0.28 : 0.2;
        for (let k = 0; k < 48; k++) {
          const p = (phase - k * 0.013) / 1.16;
          if (p < 0 || p > 1) continue;
          const x = w * ((small ? 0.39 : 0.31) - travel * p);
          const y = small ? my + r * (0.1 + p * 0.83) : h * (0.086 + 0.153 * p);
          g.globalAlpha = min(1, 5 * p, 5 * (1 - p)) * (1 - k / 48);
          if (k < 18 || k % 3 === 0) pixel(x, y, k < 6 ? milk : k < 20 ? sun : berry, 2);
          if (k === 0) {
            pixel(x - 1, y, milk, 4);
            pixel(x, y - 2, milk, 1, 5);
          }
          if (k > 10 && k % 8 === 0) pixel(x, y - (k % 5) - 1, sun);
        }
        g.globalAlpha = 1;
      }
    }
    if (clouds) {
      const mid = round(w / 2);
      const a = round(16 * sin(t * 0.24));
      const b = round(21 * sin(t * 0.17));
      g.drawImage(clouds, 0, 0, mid, h, a, 0, mid, h);
      const width = clouds.width - mid;
      g.drawImage(clouds, mid, 0, width, h, mid - b, 0, width, h);
    }
  }

  function lake(t: number) {
    // Keep the reflections in the sliver of open water between the two shores.
    for (let i = 0; i < 38; i++) {
      const u = (i * 0.618) % 1;
      const x = w * (0.365 + 0.27 * u) + 3 * sin(t * 0.86 + i);
      const y = hor + 14 + round(((i * 11.3) % 19) * h * 0.0029);
      if (y >= ground(x) - 3) continue;
      const shimmer = 0.5 + 0.5 * sin(t * (1.4 + (i % 5) / 5) + i * 3.8);
      g.globalAlpha = 0.18 + 0.67 * shimmer;
      pixel(x, y, i % 4 ? mist : berry, 1 + 6 * shimmer);
    }
    g.globalAlpha = 1;
  }

  function beacon(t: number) {
    const x = Math.floor((round(towerX + 35 * scale) + round(towerX + 38 * scale)) / 2),
      y = Math.floor((round(towerY - 77 * scale) + round(towerY - 74 * scale)) / 2);
    const pulse = ((1 + cos((t * tau) / 3.6)) / 2) ** 4;
    const size = small || strip ? 1 : 2;
    for (let k = 4; k > 0; k--) {
      const n = size * k;
      g.globalAlpha = pulse * (0.26 / k);
      pixel(x - n, y - n + 1, lamp, n * 2 + 1, n * 2 - 1);
    }
    g.globalAlpha = pulse;
    pixel(x, y, milk);
    if (!strip && !small) {
      // Someone on the night shift crosses the row of lit windows.
      const step = (t % 23) - 6;
      for (let i = 0; i < 8; i++) {
        const shadow = max(0, 1 - Math.abs(step * 1.5 - i));
        g.globalAlpha = 0.84 * shadow;
        const left = round(towerX + (i * 6 - 22) * scale);
        const top = round(towerY - 13 * scale);
        pixel(
          left,
          top,
          deep,
          round(towerX + (i * 6 - 19) * scale) - left,
          round(towerY - 9 * scale) - top,
        );
      }
    }
    g.globalAlpha = 1;
  }

  // A little black cat sits on the first crossbar. The tail swings from a
  // fixed hip, the ears follow the meteor, then the eyes turn to the viewer.
  function cat(t: number) {
    const [x, y] = perch;
    if (hour < 5 && night.phase === "night") {
      pixel(x - 8, y - 4, ink, 17, 4);
      pixel(x - 7, y - 6, ink, 10, 3);
      pixel(x + 2, y - 6, ink, 7, 5);
      pixel(x + 2, y - 8, ink, 2, 3);
      pixel(x + 7, y - 8, ink, 2, 3);
      pixel(x - 7, y - 6, mist, 7);
      pixel(x + 1, y - 5, catColors.r, 2, 4);
      pixel(x - 1, y - 3, catColors.r, 2);
      pixel(x + 4, y - 3, catColors.g, 1);
      pixel(x + 7, y - 3, catColors.g, 1);
      pixel(x - 10, y - 2, ink, 5, 2);
      pixel(x - 10, y - 2 + sin(t * 2), berry, 2);
      const d = round((t % 4) * 2);
      pixel(x + 10, y - 9 - d, milk, 3);
      pixel(x + 11, y - 8 - d, milk);
      pixel(x + 10, y - 7 - d, milk, 3);
      if (hour === 3 && t % 127 < 5) {
        const [u, v] = night.secondPerch;
        pen.sprite(u - 3, v - 8, tinyCat, catColors);
      }
      return;
    }
    const looking = t % 17 > 1 && t % 17 < 3.8;
    const blink = t % 5.8 > 4.9 && t % 5.8 < 5.14;
    const scarf = small ? 0 : 2;
    const head = looking ? 1 : 0;
    const rise = looking ? -1 : 0;
    for (let i = 0; i < 10; i++) {
      const swing = sin(t * 2.4 - i * 0.28) * 0.42 * i;
      const edge = x - 6 - min(i, 3) + swing;
      pixel(edge, y - 2 + i, i === 9 ? rose : ink, 3);
      pixel(edge, y - 2 + i, i > 7 ? berry : violet);
    }
    pixel(x - 6, y - 5, ink, 11, 5);
    pixel(x - 5, y - 7, ink, 9, 3);
    pixel(x - 4, y - 9, ink, 8, 3);
    pixel(x + 4, y - 5, mist, 1, 5);
    pixel(x - 6, y - 5, violet, 1, 4);
    pixel(x + 1, y - 1, mist, 2);
    pixel(x - 5, y - 1, violet, 5);
    const hx = x + head,
      hy = y - 14 + rise;
    pixel(hx - 5, hy, ink, 11, 5);
    pixel(hx - 4, hy - 1, ink, 9, 8);
    const ear = hy - 3 + Number(sin(2.8 * t) > 0.92);
    pixel(hx - 4, ear, ink, 2, 3);
    pixel(hx - 4, ear, mist, 1, 2);
    pixel(hx - 5, hy, violet, 1, 4);
    pixel(hx + 3, hy - 3, ink, 2, 3);
    pixel(hx + 4, hy - 3, berry, 1, 3);
    pixel(hx + 5, hy, mist, 1, 4);
    pixel(hx - 2, hy - 1, mist, 5);
    pixel(hx + 1, hy - 1, rose, 2);
    pixel(hx - 3, ear + 1, catColors.p);
    pixel(hx + 3, hy - 2, catColors.p);
    pixel(hx + head, hy + 4 - head, catColors.p);
    if (!blink) {
      for (const side of [-2, 2]) {
        pixel(hx + side + head, hy + 2 - head, catColors.w, 2);
        pixel(hx + side + head, hy + 3 - head, catColors.g, 2);
      }
    } else {
      pixel(hx - 2, hy + 3, mist, 2);
      pixel(hx + 2, hy + 3, mist, 2);
    }
    pixel(x - 4, y - 8, catColors.r, 8, 1);
    for (let i = 0; i < 5 + scarf; i++)
      pixel(x - 5 - i, y - 8 + sin(3 * t - i * 0.65) * i * 0.24, catColors.r, 1, 2);
  }

  return (time: number) => {
    const t = strip ? time * 0.48 : time;
    g.clearRect(0, 0, w, h);
    sky(t);
    if (night.foreground) {
      g.globalCompositeOperation = "destination-out";
      g.drawImage(night.foreground, 0, 0);
      g.globalCompositeOperation = "source-over";
    }
    if (!strip) {
      lake(t);
      cat(t);
    }
    beacon(t);
  };
}
