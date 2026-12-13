"use client";

import { useLayoutEffect, useRef } from "react";
import { Passage, previousPage, useProjection } from "./Projection";
import { useTickets } from "./Tickets";
import { allTickets, has } from "../_lib/tickets";
import { ambientClock } from "../_lib/ambient";
import { pens } from "../_lib/art";
import { calendarIndex } from "../_lib/history";

// The referring page may only select a known local destination.
export function OriginLink({ project }: { project?: string }) {
  const { ready } = useProjection();
  const source = ready ? previousPage() : null;
  if (!source) return null;
  if (
    !project &&
    source.pathname === "/projects/" &&
    location.pathname === "/notes/the-ninth-pixel/"
  )
    return <Passage href="/projects/#ninth-pixel">← 回到作品介绍</Passage>;
  if (source.pathname !== "/about/") return null;
  const object = source.searchParams.get("room");
  if (
    project === "ninth-pixel" &&
    (object === "calendar" || calendarIndex(object) !== -1) &&
    location.pathname !== "/projects/"
  )
    return <Passage href={"/about/?room=" + object + "#room"}>← 回到日历</Passage>;
  if (project) {
    if (object !== "desk-" + project && !(object === "desk" && project === "ninth-pixel"))
      return null;
    return <Passage href={"/about/?room=desk-" + project + "#room"}>← 回到房间的电脑</Passage>;
  }
  if (object === "books") return <Passage href="/about/?room=books#room">← 回到书架</Passage>;
  if (object === "calendar" || calendarIndex(object) !== -1)
    return <Passage href={"/about/?room=" + object + "#room"}>← 回到日历</Passage>;
  return null;
}

const scenes = {
  work: ["作品集", "选一张卡带，看看里面有什么", "/projects/"],
  note: ["制作手记", "第九颗像素逃到哪里去了", "/notes/the-ninth-pixel/"],
  cut: ["剪辑台", "亲手接上那束光", "/archive/#splice"],
  tickets: ["票根夹", "胶片接好了，看看还差哪张票", "/archive/#tickets"],
  film: ["午夜场", "票齐了，去看那位多出来的演员", "/archive/after-hours/"],
  game: ["零点来电", "散场了。房间里的电话还在响。", "/about/?room=game#room"],
} as const;
type Scene = keyof typeof scenes;

// A contact print, 3:1. All coordinates are on the same pixel grid.
function print(canvas: HTMLCanvasElement, scene: Scene, proof: boolean) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const { box, oval, line, glow, dot } = pens(g);
  const paper = "#fff0c8",
    amber = "#fcaf75",
    red = "#ff796b",
    mint = "#92ece0";
  const tint = proof ? mint : amber,
    ink = "#100f1d",
    edge = proof ? "#487b84" : "#965568";
  const film = scene === "cut" || scene === "tickets" || scene === "film";
  box(0, 0, 96, 32, proof ? "#132535" : "#281d36");
  glow(film ? 68 : 48, 16, 39, tint + "55");
  for (let x = 0; x < 96; x += 2) {
    for (let y = 0; y < 3; y++) dot(x + (y % 2), 23 + y, "#15102099");
  }
  box(0, 26, 96, 6, ink);
  box(4, 26, 88, 1, edge);
  box(12, 27, 50, 1, "#392338");
  for (const [x, y] of [
    [9, 13],
    [19, 8],
    [77, 17],
    [88, 6],
    [72, 4],
  ]) {
    box(x - 1, y, 3, 1, edge);
    box(x, y - 1, 1, 3, edge);
    dot(x, y, paper);
  }
  if (film) {
    for (let x = 40; x < 81; x++) {
      const h = Math.round((x - 40) / 4);
      box(x, 16 - h, 1, 1 + 2 * h, tint + "75");
    }
    box(80, 5, 2, 22, paper);
    box(22, 13, 15, 10, ink);
    box(24, 15, 10, 4, edge);
    box(36, 15, 4, 3, ink);
    box(39, 13, 2, 7, ink);
    line(26, 22, 22, 26, ink);
    line(32, 22, 36, 26, ink);
    box(27, 20, 3, 1, red);
  } else if (scene === "note") {
    for (let i = 0; i < 40; i++) {
      const depth = Math.round(3 * Math.abs(Math.sin((i / 40) * Math.PI * 2)));
      box(28 + i, 13 - depth, 1, 14, ink);
      box(28 + i, 11 - depth, 1, 13, amber);
      box(28 + i, 10 - depth, 1, 12, paper);
      if (i % 20 > 2 && i % 20 < 16) for (const y of [13, 16, 19]) dot(28 + i, y - depth, edge);
    }
    box(47, 11, 1, 13, edge);
    box(54, 18, 3, 8, red);
  } else {
    box(30, 4, 33, 20, ink);
    box(31, 4, 31, 18, tint);
    box(33, 6, 23, 14, "#13303a");
    box(34, 7, 21, 1, "#32616b");
    box(58, 7, 2, 2, red);
    box(58, 12, 2, 6, edge);
    box(27, 24, 39, 2, edge);
    box(29, 24, 23, 1, paper);
    if (scene === "game") {
      box(43, 10, 5, 6, red);
      dot(44, 12, ink);
      dot(46, 12, ink);
      box(35, 17, 18, 1, mint);
      box(56, 23, 2, 2, ink);
      box(55, 21, 4, 2, red);
    } else {
      for (const [x, y, w] of [
        [35, 9, 11],
        [37, 11, 16],
        [37, 13, 8],
        [35, 15, 3],
      ])
        box(x, y, w, 1, y === 13 ? amber : mint);
    }
  }
  const base = g.getImageData(0, 0, 96, 32);
  return ambientClock(canvas, 8, (t) => {
    g.putImageData(base, 0, 0);
    if (film) {
      for (const x of [24, 35]) {
        oval(x, 9, 5, 5, ink);
        oval(x, 9, 4, 4, tint);
        for (let i = 0; i < 3; i++) {
          const a = t * 1.3 + (i * Math.PI * 2) / 3;
          oval(x + 2 * Math.cos(a), 9 + 2 * Math.sin(a), 1, 1, ink);
        }
      }
      for (let j = 0; j < 7; j++)
        dot(58 + ((j * 7 + t * 3) % 21), 11 + ((j * 3.2 + t) % 10), paper);
    } else if (scene === "note") {
      const x = 37 + ((t * 7) % 23);
      const y = 8 - 5 * Math.sin((Math.PI * (x - 37)) / 23);
      box(x - 3, y, 2, 1, amber);
      box(x, y - 1, 3, 3, red);
    } else if (scene === "game") {
      const d = Math.floor(t * 4) % 4;
      if (d < 3) {
        line(67 + d, 9, 69 + d, 6, paper);
        line(68 + d, 12, 72 + d, 11, red);
      }
    } else if (t % 1 < 0.5) box(40, 15, 2, 2, paper);
  });
}

export function NextScene({ kind }: { kind: "work" | "note" | "cut" | "game" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { proof } = useProjection();
  const { mask } = useTickets();
  const scene =
    kind !== "cut" ? kind : allTickets(mask) ? "film" : has(mask, "splice") ? "tickets" : "cut";
  const [label, text, href] = scenes[scene];
  useLayoutEffect(() => print(ref.current!, scene, proof), [scene, proof]);
  return (
    <Passage className="next-scene" href={href}>
      <canvas width={96} height={32} ref={ref} aria-hidden="true" />
      <span>
        <small>{label}</small>
        {text}
      </span>
      <i aria-hidden="true">→</i>
    </Passage>
  );
}
