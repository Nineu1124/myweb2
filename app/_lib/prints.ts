import { pens } from "./art";
import { printPhoto } from "./souvenirs";
import { keepsakes } from "./memories";

function download(canvas: HTMLCanvasElement, name: string) {
  const a = document.createElement("a");
  a.download = "nineu-" + name + ".png";
  a.href = canvas.toDataURL("image/png");
  a.click();
}
function sheet(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return;
  g.imageSmoothingEnabled = false;
  g.fillStyle = "#f6efd8";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#261b30";
  g.font = "24px Zpix, monospace";
  return g;
}
export function savePhoto(photo: HTMLCanvasElement, n: number, title: string) {
  const g = sheet(1440, 624);
  if (!g) return;
  g.drawImage(photo, 48, 40, 1344, 512);
  g.fillText("nineu   /   " + String(n + 1).padStart(2, "0") + "     " + title, 48, 598);
  download(g.canvas, "print-" + (n + 1));
}

// Use the actual displayed projection, including the user's pinned photograph,
// sky and light cues. Redraw only the nine individual negatives for the strip.
export function saveFinale(room: HTMLCanvasElement) {
  const g = sheet(1608, 1608),
    tile = sheet(168, 64);
  if (!g || !tile) return;
  const { box, oval } = pens(g);
  const ink = "#1b1628",
    salmon = "#eb665b",
    paper = "#f6efd8";
  box(0, 0, 1608, 810, ink);
  g.fillStyle = paper;
  g.font = "44px Zpix, monospace";
  g.fillText("第九格放映室", 84, 80);
  g.font = "28px Zpix, monospace";
  g.fillStyle = "#ff9880";
  g.fillText("nineu   /   AFTER HOURS     09 . 09", 945, 74);
  g.drawImage(room, 84, 110, 1440, 664);
  // A paw stamp on the upper margin.
  oval(392, 65, 17, 11, salmon);
  for (const [x, y] of [
    [370, 52],
    [384, 41],
    [401, 41],
    [415, 52],
  ])
    oval(x, y, 6, 7, salmon);
  for (let y = 114; y < 773; y += 40) {
    box(27, y, 23, 16, paper);
    box(1558, y, 23, 16, paper);
  }
  for (let x = 0; x < 1608; x += 32) box(x, 805, 16, 10, salmon);
  const p = pens(tile);
  keepsakes.forEach(([name], id) => {
    const x = 24 + (id % 3) * 528,
      y = 842 + Math.floor(id / 3) * 240;
    printPhoto(p, id + 3, 168, 64);
    g.drawImage(tile.canvas, x, y, 504, 192);
    g.fillStyle = ink;
    g.fillText("0" + (id + 1) + "   " + name, x, y + 222);
  });
  box(0, 1562, 1608, 46, ink);
  g.font = "24px Zpix, monospace";
  g.fillStyle = paper;
  g.fillText("散场留念     /     谢谢你坐到了最后一排。", 24, 1593);
  for (let i = 0; i < 9; i++)
    box(1540 + (i % 3) * 12, 1568 + Math.floor(i / 3) * 12, 10, 10, i === 8 ? salmon : paper);
  download(g.canvas, "after-hours");
}
