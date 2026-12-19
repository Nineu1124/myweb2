import type { Pen } from "../../_lib/art";
import type { Illustrator } from "./Canvas";
import { cloud, cream, gold, ink, mint, noise, plate, red, ripples, wash } from "./paper";
import { docks, paint, manifest, type Cargo, type Dock, type Port } from "./cargo";

const sea = "#123859";
function harbour(p: Pen) {
  const { box, line, oval, dot, glow } = p;
  wash(p, ["#287db1", "#55c6cc", "#ffdf9b"], 38);
  glow(131, 22, 32, "#fff8bb90");
  oval(131, 22, 11, 11, cream);
  for (const [x, y, w] of [
    [4, 12, 46],
    [45, 6, 36],
    [130, 17, 27],
    [154, 9, 41],
  ])
    cloud(p, x, y, w, "#fff7cacf");
  const rand = noise(37);
  for (let i = 0; i < 37; i++) box(i * 6, 28 + rand(6), 5 + rand(8), 11, "#328395");
  // Cranes on the breakwater.
  for (const x of [22, 156]) {
    box(x, 16, 3, 23, sea);
    line(x + 3, 16, x + 8, 36, sea);
    for (let i = 0; i < 18; i += 4) line(x, 17 + i, x + 3 + i / 4, 21 + i, sea);
    box(x - 10, 15, 39, 2, sea);
    box(x - 10, 15, 39, 1, gold);
    box(x - 6, 17, 5, 4, sea);
    line(x - 9, 14, x, 7, sea);
    line(x, 7, x + 28, 14, sea);
    box(x, 7, 1, 10, sea);
    box(x + 22, 17, 1, 10, sea);
    box(x + 20, 26, 5, 2, sea);
  }
  box(0, 36, 192, 60, "#177792");
  ripples(p, 36, 280, "#46cbbe86");
  ripples(p, 54, 112, "#152f576a");
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 58; j++) {
      const w = 36 + Math.floor(j * 0.62);
      box(dir === -1 ? 0 : 192 - w, 38 + j, w, 1, j % 6 === 0 ? "#613b46" : "#c47852");
      if (j % 6 === 1) box(dir === -1 ? 0 : 192 - w, 38 + j, w, 1, "#f7b664");
      const x = dir === -1 ? w : 192 - w;
      box(x - (dir === -1 ? 2 : 4), 38 + j, 7, 1, sea);
      box(x - (dir === 1 ? 0 : 1), 38 + j, 3, 1, j % 14 < 7 ? gold : ink);
      dot(x + dir * 6, 38 + j, ink);
    }
    for (const y of [48, 74, 92]) {
      const x = dir < 0 ? 6 : 184;
      oval(x, y, 5, 2, ink);
      box(x - 2, y - 5, 5, 5, sea);
      oval(x, y - 6, 4, 2, ink);
      box(x - 2, y - 7, 5, 1, cream);
    }
  }
  // Mooring in the middle is the single waiting space.
  for (let i = 0; i < 28; i++) {
    const d = 16 + Math.round(i * 0.2);
    box(96 - d, 68 + i, d * 2, 1, ink);
    box(98 - d, 68 + i, d * 2 - 4, 1, i % 6 ? "#985746" : "#603643");
  }
  box(81, 69, 30, 2, gold);
  for (let x = 80; x < 112; x += 6) box(x, 90, 4, 2, gold);
}

function crate(p: Pen, x: number, y: number, kind: Cargo) {
  const { box, line, oval } = p;
  const c = paint[kind];
  box(x - 12, y - 11, 25, 23, ink);
  box(x - 10, y - 13, 21, 2, ink);
  box(x - 11, y - 10, 23, 20, c);
  box(x - 11, y - 10, 23, 2, "#ffedbc9e");
  box(x - 9, y - 12, 19, 2, c);
  box(x - 11, y + 8, 23, 2, "#6c2a466e");
  for (const i of [-9, -7, 7, 9]) box(x + i, y - 8, 1, 16, "#26093764");
  box(x - 6, y - 6, 13, 13, "#fff2ca72");
  if (kind === "blue") {
    oval(x, y, 5, 5, ink);
    oval(x, y, 2, 2, c);
  } else if (kind === "red") {
    box(x - 1, y - 5, 3, 11, ink);
    box(x - 5, y - 1, 11, 3, ink);
  } else if (kind === "yellow") box(x - 5, y - 1, 11, 3, ink);
  else {
    for (let i = 0; i <= 5; i++) {
      line(x - i, y + 4, x, y - 5, ink);
      line(x + i, y + 4, x, y - 5, ink);
    }
  }
}
function boat(p: Pen, t: number, port: Port) {
  const { g, box, oval, line, dot } = p;
  g.save();
  g.translate(96, Math.round(1.25 * Math.sin(t * 2.6)));
  oval(0, 54, 35, 3, "#08436795");
  box(-22, 15, 8, 20, ink);
  box(-21, 18, 6, 11, red);
  box(-21, 20, 6, 3, cream);
  for (let i = 0; i < 4; i++) {
    const y = (i * 3.4 + t * 6) % 14;
    oval(-18 - y * 0.8, 13 - y, 1 + i, 1 + i, "#fff9d96a");
  }
  box(-31, 29, 23, 17, ink);
  box(-30, 30, 21, 15, cream);
  box(-28, 23, 18, 9, ink);
  box(-27, 24, 16, 7, cream);
  box(-31, 22, 23, 2, sea);
  for (let x = -26; x < -11; x += 5) box(x, 25, 4, 4, sea);
  for (let x = -26; x < -8; x += 6) box(x, 34, 3, 4, sea);
  box(2, 7, 2, 35, ink);
  line(2, 15, 32, 40, sea);
  const current = manifest[port.loaded];
  for (let i = 0; i < 19; i++) {
    const y = 9 + Math.sin(i * 0.38 - t * 4);
    box(4 + i, y, 1, 11, sea);
    box(4 + i, y + 1, 1, 9, current ? paint[current] : cream);
  }
  if (!current) {
    line(9, 14, 12, 17, sea);
    line(12, 17, 17, 11, sea);
  }
  for (let i = 0; i < port.loaded; i++) {
    const x = -4 + (i % 3) * 10,
      y = i < 3 ? 32 : 25;
    box(x, y, 10, 8, ink);
    box(x + 1, y + 1, 8, 6, paint[manifest[i]]);
    box(x + 1, y + 1, 8, 1, cream);
  }
  for (let i = 0; i < 14; i++) {
    box(
      -34 + i * 0.4,
      40 + i,
      70 - i * 1.15,
      1,
      i === 0 ? cream : i === 1 ? red : i > 10 ? "#d94a4b" : ink,
    );
  }
  for (let i = 0; i < 6; i++) box(-26 + i * 9, 45, 3, 2, cream);
  for (let i = 0; i < 14; i++)
    box(-32 + i * 5, 54 + Math.sin(t * 3 + i * 2), 4, 1, i % 2 ? cream : mint);
  dot(2, 7, cream);
  g.restore();
}
function position(dock: Dock, i: number) {
  if (dock === "spare") return [96, 77];
  return [96 + (dock === "left" ? -1 : 1) * (55 + i * 8), 76 - i * 17];
}
export const bay: Illustrator<Port> = (p) => {
  const base = plate(harbour);
  const { g, box, line } = p;
  return (s, t, k, old) => {
    g.drawImage(base, 0, 0);
    for (let i = 0; i < 18; i++) box(47 + ((i * 29 + t * 9) % 93), 42 + ((i * 7) % 45), 4, 1, mint);
    // Undo follows exactly the same crane track in reverse. Resetting
    // several moves at once simply shows the initial stack.
    const reverse =
      old.loaded > s.loaded || (old.loaded === s.loaded && old.spare.length > s.spare.length);
    const from = reverse ? s : old,
      to = reverse ? old : s;
    const u = reverse ? 1 - k : k;
    const shifts = docks.reduce((sum, d) => sum + Math.max(0, from[d].length - to[d].length), 0);
    const moving =
      k < 1 &&
      shifts === 1 &&
      to.loaded - from.loaded <= 1 &&
      docks.find((d) => from[d].length > to[d].length);
    const stored = moving && to.spare.length > from.spare.length;
    const stack = moving ? to : s;
    const aboard = moving ? from : s;
    if (aboard.loaded === manifest.length) {
      for (let i = 0; i < 24; i++) {
        const x = 44 + i * 4;
        const y = 8 + ((i * 31 + t * 14) % 45);
        box(x + Math.sin(i + t) * 4, y, 2, 2, [cream, red, gold, mint][i % 4]);
      }
      for (let i = 0; i < 3; i++) {
        const x = 73 + i * 18 + Math.sin(t + i) * 2;
        line(x - 3, 13 - i * 3, x, 15 - i * 3, sea);
        line(x + 3, 13 - i * 3, x, 15 - i * 3, sea);
      }
    }
    boat(p, t, aboard);
    for (const d of docks) {
      if (d === "spare" && (!stack.spare.length || stored)) {
        for (const x of [84, 106]) {
          box(x, 73, 2, 14, cream);
          box(x - 2, 73, 6, 2, cream);
          box(x - 2, 86, 6, 2, cream);
        }
        continue;
      }
      for (let i = stack[d].length - 1; i >= 0; i--) {
        const [x, y] = position(d, i + (moving === d ? 1 - u : 0));
        crate(p, x, y, stack[d][i]);
      }
    }
    if (moving) {
      const [x0, y0] = position(moving, 0);
      const x = Math.round(x0 + ((stored ? 96 : 97 + (from.loaded % 3) * 10) - x0) * u);
      const y = Math.round(
        y0 + ((stored ? 77 : from.loaded < 3 ? 35 : 28) - y0) * u - 24 * Math.sin(u * Math.PI),
      );
      line(x - 6, y - 13, x, y - 18, ink);
      line(x + 6, y - 13, x, y - 18, ink);
      box(x - 1, 0, 2, Math.max(0, y - 17), ink);
      crate(p, x, y, from[moving][0]);
    }
  };
};
