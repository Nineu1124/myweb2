"use client";
import { useState, useRef, useLayoutEffect } from "react";
import { drawRoom, objects, type ObjectId } from "../_lib/room";
import { ambientClock } from "../_lib/ambient";
import { cue } from "../_lib/score";
import { PROJECTS } from "../_lib/projects";
import {
  closeObject,
  Dialog,
  openObject,
  Passage,
  replaceOption,
  useProjection,
} from "./Projection";
import { SECTIONS } from "../_lib/site-content";
import { Mixer, CatVisit } from "./Studio";
import { Album, Calendar, MemoryShelf } from "./RoomBook";
import { photoRoll, roomBits } from "../_lib/memories";
import { calendarIndex } from "../_lib/history";
import { useTickets } from "./Tickets";
import "../styles/room-book.css";
import { usePlayback, useWorld } from "./World";
import { Cartridge } from "./Cartridge";

const names: Record<ObjectId, string> = {
  books: "翻开的那一页",
  calendar: "桌边的日历",
  window: "从这里看出去",
  photo: "三张像素相片",
  game: "零点来电",
  desk: "最近打开",
  cat: "黑猫的窝",
  record: "唱片架",
};

function Desk({ project }: { project: number }) {
  const item = PROJECTS[project];
  return (
    <div>
      <div className="deck-row desk-projects">
        {PROJECTS.map(({ short: label }, index) => (
          <button
            key={index}
            aria-pressed={project === index}
            onClick={() => replaceOption("room", "desk-" + PROJECTS[index].id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div key={project} className="crt-note">
        <h3>
          {item.title}
          {item.id === "talking-bot" && " / 小钉 AI"}
        </h3>
        <p>{item.tags.join(" · ")}</p>
        <p>{item.description}</p>
      </div>
      <Passage className="desk-open" href={"/projects/" + item.id + "/"}>
        打开作品详情 →
      </Passage>
      <Passage className="cat-route" href={"/projects/#" + item.id}>
        在作品集里看看这个项目 →
      </Passage>
    </div>
  );
}
function Inside({ id, index, mask }: { id: ObjectId; index: number; mask: number }) {
  switch (id) {
    case "window":
      return <Mixer windowOnly />;
    case "cat":
      return <CatVisit room />;
    case "record":
      return <Mixer player />;
    case "photo":
      return <Album slide={index} mask={mask} />;
    case "desk":
      return <Desk project={index} />;
    case "calendar":
      return <Calendar selected={index} />;
    case "books":
      return (
        <>
          <div className="folio">
            <div className="meta">nineu / 2026.12.13</div>
            <h3>第九颗像素逃到哪里去了？</h3>
            <p>一个坐不住的句号、一台爱撒谎的放映机，还有一位从不买票的观众。</p>
            <Passage href="/notes/the-ninth-pixel/">翻开这本手记 →</Passage>
          </div>
          <Passage className="cat-route" href="/notes/">
            查看全部笔记 →
          </Passage>
        </>
      );
    case "game":
      return <Cartridge />;
  }
}

// Only known objects and real tabs can be bookmarked. Switching tabs
// replaces this entry, so Back still closes the entire room dialog.
function position(value: string | null): [ObjectId | null, number] {
  const project = PROJECTS.findIndex(
    (p) => value === "desk-" + p.id || (value === "desk" && p.id === "ninth-pixel"),
  );
  if (project >= 0) return ["desk", project];
  if (value === "calendar" || calendarIndex(value) >= 0) return ["calendar", calendarIndex(value)];
  if (value && /^photo-(?:[1-9]|1[0-2])$/.test(value)) return ["photo", Number(value.slice(6)) - 1];
  return [objects.find(([id]) => id === value)?.[0] ?? null, 0];
}
export function Room() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { proof, room } = useProjection();
  const world = useWorld();
  const { phase, hour, mode, pinned, projected } = world;
  const playing = usePlayback() === "running" && mode === "all" && world.volume > 0;
  const mask = roomBits(world, useTickets().mask);
  const roll = photoRoll(mask);
  const hanging = roll.includes(pinned) ? pinned : -1;
  const [active, index] = position(room);
  const [hot, focus] = useState<ObjectId | null>(null);
  useLayoutEffect(() => {
    const c = ref.current!;
    const paint = drawRoom(c, phase, hour, playing, proof, mask, hanging, projected);
    if (paint) return ambientClock(c, 8, paint);
  }, [phase, hour, playing, proof, mask, hanging, projected]);
  function enter(id: ObjectId) {
    openObject(id === "photo" && hanging >= 0 ? "photo-" + (hanging + 1) : id);
    cue(id === "game" ? "fault" : id === "cat" ? "purr" : id === "record" ? "spool" : "wire");
  }
  return (
    <section id="room" className="studio-room">
      <div className="room-heading">
        <h1>关于我</h1>
        <span lang="en">
          {SECTIONS.about.index}　/　{SECTIONS.about.title}
        </span>
        <small>点点屋里的东西</small>
      </div>
      <div className="enhanced">
        <div className="attic" onPointerLeave={() => focus(null)}>
          <canvas width={360} height={166} ref={ref} aria-hidden="true" />
          {objects.map(([id, label, x, y, w, h]) => (
            <button
              key={id}
              id={"hit-" + id}
              data-alternate={"key-" + id}
              type="button"
              data-own-sound=""
              className={"room-hit" + (hot === id ? " hot" : "")}
              aria-label={"查看" + label}
              aria-haspopup="dialog"
              tabIndex={-1}
              onPointerEnter={() => focus(id)}
              onClick={() => enter(id)}
              style={{
                left: x / 3.6 + "%",
                top: y / 1.66 + "%",
                width: w / 3.6 + "%",
                height: h / 1.66 + "%",
              }}
            >
              <i />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="object-list" onPointerLeave={() => focus(null)}>
          {objects.map(([id, label], i) => (
            <button
              key={id}
              id={"key-" + id}
              className="object-key"
              aria-haspopup="dialog"
              data-own-sound=""
              data-active={hot === id || undefined}
              onFocus={() => focus(id)}
              onBlur={() => focus(null)}
              onPointerEnter={() => focus(id)}
              onClick={() => enter(id)}
            >
              <small>{String(i + 1).padStart(2, "0")}</small>
              {label}
            </button>
          ))}
        </div>
        <MemoryShelf mask={mask} roomCanvas={ref} />
      </div>
      {active && (
        <Dialog
          key={active}
          returnId={"key-" + active}
          code={
            active === "game"
              ? "09  /  CARTRIDGE"
              : "ROOM  /  0" + (objects.findIndex((o) => o[0] === active) + 1)
          }
          title={
            active === "photo" && roll.length > 3
              ? "相册　/　" + roll.length + " 张"
              : names[active]
          }
          onDismiss={() => {
            focus(null);
            closeObject();
          }}
        >
          <Inside id={active} index={index} mask={mask} />
        </Dialog>
      )}
    </section>
  );
}
