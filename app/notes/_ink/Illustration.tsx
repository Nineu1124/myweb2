"use client";

import { useState, type ReactNode } from "react";
import type { NoteId } from "../../_lib/note-routes";
import { Print } from "./Canvas";
import { universe } from "./universe";
import { cat, sitting } from "./cat";
import { bay } from "./bay";
import {
  docks,
  initialPort,
  manifest,
  move,
  names,
  marks,
  paint,
  portHint,
  type Dock,
  type Port,
} from "./cargo";
import { trees, firstWrite, type Author } from "./trees";
import { cards, cardNames, differences, hands, firstDeal, isPair } from "./cards";
import { reel } from "./pixel";
import s from "./play.module.css";

function Caption({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figcaption className={s.caption}>
      <span>{title}</span>
      <span>{children}</span>
    </figcaption>
  );
}

function Result({ children }: { children: ReactNode }) {
  return (
    <div className={s.answer} role="status" aria-atomic="true">
      {children}
    </div>
  );
}

function Compare() {
  const [{ value, duration }, set] = useState({ value: 50, duration: 0 });
  return (
    <>
      <Caption title="两张首页">左右拖动分界线</Caption>
      <div className={s.stage}>
        <Print illustrator={universe} frame={value} duration={duration} />
        <input
          type="range"
          aria-label="旧稿所占比例"
          aria-valuetext={`左边旧稿 ${value}%，右边新稿 ${100 - value}%`}
          min={0}
          max={100}
          step={1}
          value={value}
          onChange={(e) => set({ value: e.currentTarget.valueAsNumber, duration: 0 })}
        />
      </div>
      <div className={s.row}>
        {[100, 50, 0].map((n, i) => (
          <button
            key={n}
            aria-pressed={value === n}
            onClick={() => set({ value: n, duration: 260 })}
          >
            {["只看旧稿", "左右对照", "只看新稿"][i]}
          </button>
        ))}
      </div>
      <Result>
        {value === 0
          ? "山谷里空下来的地方，刚好放四行菜单。"
          : value === 100
            ? "四颗星球，四个入口。那时候得先记住哪颗通往哪里。"
            : "左边是重画的旧星空，右边是现在的山谷。"}
      </Result>
    </>
  );
}

function DrawingStudy() {
  const [frame, set] = useState(sitting);
  const { version, pet, grid } = frame;
  return (
    <>
      <Caption title="黑猫的三张画稿">点猫咪，看看爪子</Caption>
      <div className={s.stage}>
        <Print illustrator={cat} frame={frame} duration={250} />
        <div className={s.hot}>
          <button aria-pressed={pet} onClick={() => set({ ...frame, pet: !pet })}>
            <span>{pet ? "松开手" : "摸摸头"}</span>
          </button>
          <button aria-pressed={grid} onClick={() => set({ ...frame, grid: !grid })}>
            <span>{grid ? "收起网格" : "显示网格"}</span>
          </button>
        </div>
      </div>
      <div className={s.row}>
        {["草稿", "坐稳", "系上围巾"].map((v, i) => (
          <button
            key={v}
            aria-pressed={version === i}
            onClick={() => set({ ...frame, version: i })}
          >
            {v}
          </button>
        ))}
      </div>
      <Result>
        {
          [
            pet ? "看，爪子底下漏光了。整只猫抬高了两格。" : "草稿。摸一下脑袋，它就会整只跳起来。",
            pet ? "这次只抬头，爪子还踩着原来那条线。" : "先把爪子钉在同一条线上。试着摸一下。",
            pet ? "眼睛弯了，围巾跟着抬起一格。爪子没动。" : "定稿。戴上红围巾，这下认得出它了。",
          ][version]
        }
      </Result>
    </>
  );
}

const pier: Record<Dock, string> = { left: "左岸", right: "右岸", spare: "寄放" };
function CargoGame() {
  const [trail, setTrail] = useState<Port[]>([initialPort]);
  const port = trail[trail.length - 1];
  const done = port.loaded === manifest.length;
  const stuck = !done && !docks.some((d) => move(port, d));
  const [warning, warn] = useState("");
  const [hint, showHint] = useState(false);
  function change(steps: Port[]) {
    warn("");
    showHint(false);
    setTrail(steps);
  }
  function pick(dock: Dock) {
    const next = move(port, dock);
    if (next) change([...trail, next]);
    else {
      showHint(false);
      warn(
        dock === "spare"
          ? "还没轮到这箱，等船旗换成它的颜色。"
          : "寄放位已经满了。先装船，或退回一步。",
      );
    }
  }
  const last = trail.at(-2);
  const placed = last && port.loaded === last.loaded;
  const answer = done
    ? "六箱都装好了。最后一班船可以出港了！"
    : stuck
      ? "卡住了。绿箱还在左岸，寄放位却满了。试试往回退两步。"
      : warning ||
        (hint
          ? portHint(port)
          : (placed ? `${names[port.spare[0]]}箱已寄放。` : "") +
            `下一箱要${names[manifest[port.loaded]]}色。` +
            (port.loaded >= 4 && port.spare.length
              ? "点寄放位也能装船。"
              : port.spare.length
                ? "寄放位满了，留意两岸最前面的箱子。"
                : "选两岸最前面的箱子，颜色不对就先寄放。"));
  return (
    <>
      <Caption title="一格小码头">
        装船　{port.loaded} / {manifest.length}
      </Caption>
      <div className={s.stage}>
        <Print illustrator={bay} frame={port} duration={390} />
        <div className={s.hot}>
          {docks.map((d) => {
            const c = port[d][0];
            const label = port[d].map((item) => names[item] + marks[item]).join("、");
            return (
              <button
                key={d}
                disabled={!c || stuck}
                aria-label={pier[d] + (c ? "，从前到后 " + label : "，空")}
                onClick={() => pick(d)}
              >
                <span>
                  {pier[d]}
                  <i style={{ color: c ? paint[c] : undefined }}>{c ? names[c] : "空"}</i>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className={s.order}>
        <span>船单</span>
        {manifest.map((c, i) => (
          <span
            key={i}
            role="img"
            className={i < port.loaded ? s.loaded : undefined}
            aria-current={i === port.loaded ? "step" : undefined}
            aria-label={names[c] + marks[c] + (i < port.loaded ? "已装" : "")}
            style={{ color: paint[c] }}
          >
            {names[c]}
          </span>
        ))}
      </div>
      <div className={s.row}>
        <button disabled={trail.length < 2} onClick={() => change(trail.slice(0, -1))}>
          退一步
        </button>
        <button
          disabled={done || stuck}
          aria-pressed={hint}
          onClick={() => {
            warn("");
            showHint(!hint);
          }}
        >
          提示
        </button>
        <button disabled={trail.length < 2} onClick={() => change([initialPort])}>
          重来
        </button>
      </div>
      <Result>{answer}</Result>
    </>
  );
}

const words = ["手记", "随笔"];
function Desktop() {
  const [frame, set] = useState(firstWrite);
  const { split, saved } = frame;
  const last = saved.at(-1);
  function save(i: Author) {
    set({ split, saved: [...saved.filter((x) => x !== i), i] });
  }
  const label = (i: Author) => (saved.includes(i) ? words[i] : "笔记");
  return (
    <>
      <Caption title="同一行字">点电脑存盘</Caption>
      <div className={s.stage}>
        <Print illustrator={trees} frame={frame} duration={380} />
        <div className={s.hot}>
          {([0, 1] as const).map((i) => (
            <button key={i} onClick={() => save(i)}>
              <span>
                {i ? "B" : "A"} 存「{words[i]}」
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className={s.row}>
        <button aria-pressed={!split} onClick={() => set({ ...frame, split: false })}>
          共用目录
        </button>
        <button aria-pressed={split} onClick={() => set({ ...frame, split: true })}>
          独立工作树
        </button>
        <button disabled={!saved.length} onClick={() => set({ split, saved: [] })}>
          重置
        </button>
      </div>
      <Result>
        <b>
          {split
            ? `A · ${label(0)}　 B · ${label(1)}`
            : `文件里写着「${last === undefined ? "笔记" : words[last]}」`}
        </b>
        {saved.length < 2
          ? "让两边各存一次，再切换目录对照。"
          : split
            ? "两份改动都在。合并到同一行时，还得选一个。"
            : `${last ? "B" : "A"} 后存，盖掉了 ${last ? "A" : "B"} 写的字。试试独立工作树。`}
      </Result>
    </>
  );
}

function ProofCards() {
  const [deal, set] = useState(firstDeal);
  const { faceUp, round } = deal;
  const hand = hands[round];
  const pair = faceUp.length === 2;
  const match = isPair(deal);
  function turn(i: number) {
    const next = faceUp.includes(i) ? faceUp.filter((x) => x !== i) : [...faceUp.slice(-1), i];
    set({ round, faceUp: next });
  }
  return (
    <>
      <Caption title="找出同效牌">
        第 {round + 1} 手　/　{hands.length}
      </Caption>
      <div className={s.stage}>
        <Print illustrator={cards} frame={deal} duration={330} />
        <div className={s.hot}>
          {cardNames.map((name, i) => (
            <button key={name} aria-pressed={faceUp.includes(i)} onClick={() => turn(i)}>
              <span>{name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={s.rules}>
        {faceUp.map((i) => (
          <div key={i}>
            <b>{cardNames[i]}</b>
            {hand[i]}
          </div>
        ))}
        {faceUp.length < 2 && (
          <div>{faceUp.length ? "再翻一张，比较一下。" : "点两张牌，找出效果完全一样的一对。"}</div>
        )}
      </div>
      <Result>
        <span className="sr">{faceUp.map((i) => cardNames[i] + hand[i]).join(" ")}</span>
        {match
          ? "抓到了。画得再不一样，打出去也是同一个效果。"
          : pair
            ? differences[round] + " 点第三张换牌。"
            : "再点同一张，可以翻回去。"}
      </Result>
      <div className={s.row}>
        <button disabled={!faceUp.length} onClick={() => set({ round, faceUp: [] })}>
          全部盖回
        </button>
        <button
          aria-disabled={!match}
          onClick={() => {
            if (match) set({ round: (round + 1) % hands.length, faceUp: [] });
          }}
        >
          {round === hands.length - 1 ? "从头再玩" : "下一手 →"}
        </button>
      </div>
    </>
  );
}

function Projector() {
  const [frame, set] = useState({ away: false, count: false });
  const { away, count } = frame;
  return (
    <>
      <Caption title="放映机的口供">点画面借走红点</Caption>
      <div className={s.stage}>
        <Print illustrator={reel} frame={frame} duration={480} />
        <div className={s.hot}>
          <button aria-pressed={away} onClick={() => set({ away: !away, count })}>
            <span>{away ? "还给方阵" : "借走红点"}</span>
          </button>
          <button aria-pressed={count} onClick={() => set({ away, count: !count })}>
            <span>{count ? "继续放映" : "停机数一数"}</span>
          </button>
        </div>
      </div>
      <Result>
        {count
          ? away
            ? "方阵里只有八颗。红的在右手边那个小框里。"
            : "八颗白的，一颗红的。这回它没撒谎。"
          : away
            ? "放映机坚持说「方阵满员，九颗，一颗也没少。」"
            : "放映机说「方阵满员，九颗。」"}
      </Result>
    </>
  );
}

const plates = {
  universe: Compare,
  cat: DrawingStudy,
  bay: CargoGame,
  trees: Desktop,
  cards: ProofCards,
  pixel: Projector,
};
export function Illustration({ id }: { id: NoteId }) {
  const Play = plates[id];
  return (
    <>
      <figure className={s.play} data-illustration={id}>
        <Play />
      </figure>
      <noscript>
        <p>这幅像素画需要 JavaScript 才能动手玩。全文在下面。</p>
      </noscript>
    </>
  );
}
