"use client";
import { useRef, useState, useLayoutEffect, type RefObject } from "react";
import { savePhoto, saveFinale } from "../_lib/prints";
import { Passage, replaceOption, openObject } from "./Projection";
import { useWorld, remember } from "./World";
import { keepsakes, photos, photoRoll, finale, found } from "../_lib/memories";
import { historyDays } from "../_lib/history";
import { pens } from "../_lib/art";
import { printPhoto, charm } from "../_lib/souvenirs";
import { cue } from "../_lib/score";

function Token({ id }: { id: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (g) charm(pens(g), 0, 0, id);
  }, [id]);
  return <canvas width={17} height={14} ref={ref} aria-hidden="true" />;
}

export function MemoryShelf({
  mask,
  roomCanvas,
}: {
  mask: number;
  roomCanvas: RefObject<HTMLCanvasElement | null>;
}) {
  const { projected, temporary } = useWorld();
  const roll = photoRoll(mask);
  const [chosen, choose] = useState<number | null>(null);
  const unlocked = finale(mask);
  const current = chosen ?? (roll.length > 3 ? roll[roll.length - 1] - 3 : 0);
  const item = keepsakes[current];
  const visible = found(mask, current);
  function openFromShelf(button: HTMLButtonElement, id: string) {
    // WebKit doesn't focus tapped buttons automatically. Keep the shelf as
    // the return point when this dialog closes.
    button.focus({ preventScroll: true });
    openObject(id);
  }
  return (
    <div className="room-book">
      <div className="book-bar">
        <button
          className="inventory"
          aria-expanded={chosen !== null}
          aria-controls="collection"
          onClick={() => choose(chosen === null ? current : null)}
        >
          <i aria-hidden="true" className="book-icon" />
          房间里的变化 <span>{roll.length - 3} / 9</span> {chosen === null ? "+" : "−"}
        </button>
        {unlocked ? (
          <button
            className="lamp-key"
            data-own-sound=""
            aria-pressed={projected}
            onClick={() => {
              remember({ projected: !projected });
              cue(projected ? "press" : "found");
              document.querySelector(".attic")?.scrollIntoView({ block: "nearest" });
            }}
          >
            {projected ? "开灯，回房间" : "关灯放映"} <i aria-hidden="true">✦</i>
          </button>
        ) : (
          <span className="book-hint">{mask ? "相册里有新照片" : "看看能带回什么"}</span>
        )}
      </div>
      {unlocked && (
        <p className="light-note" role="status">
          {projected && mask === 511
            ? "九张相片都洗好了。猫在纪念票上留了个爪印。"
            : projected
              ? "两只猫坐在星光里，红点正从第一颗星走向第九颗。"
              : "三个结局都看过了。关上灯，猫还有一场放映。 "}
          {projected && mask === 511 && (
            <button
              className="final-print"
              onClick={() => {
                if (roomCanvas.current) saveFinale(roomCanvas.current);
              }}
            >
              保存散场纪念票 ↓
            </button>
          )}
        </p>
      )}
      <div className="collection" hidden={chosen === null} id="collection">
        <div className="token-grid">
          {keepsakes.map(([name], id) => (
            <button
              key={id}
              aria-pressed={current === id}
              aria-label={id + 1 + " " + (found(mask, id) ? name : "未发现，查看线索")}
              onClick={() => choose(id)}
            >
              {found(mask, id) ? <Token id={id} /> : <span>{String(id + 1).padStart(2, "0")}</span>}
            </button>
          ))}
        </div>
        <div className="found-note" key={current} aria-live="polite">
          <small>
            {visible ? "已带回" : "线索"}　/　{String(current + 1).padStart(2, "0")}
          </small>
          <h3>
            {visible
              ? item[0]
              : [
                  "猫窝",
                  "窗户",
                  "放映机",
                  "木架 · 左",
                  "木架 · 中",
                  "木架 · 右",
                  "电脑",
                  "窗外",
                  "唱片架",
                ][current]}
          </h3>
          <p>{item[visible ? 1 : 2]}</p>
          {visible ? (
            <button
              data-alternate="key-photo"
              onClick={(e) => openFromShelf(e.currentTarget, "photo-" + (current + 4))}
            >
              翻到这一张 →
            </button>
          ) : item[3].startsWith("/about/") ? (
            <button
              data-alternate={current === 0 ? "key-cat" : "key-game"}
              onClick={(e) => openFromShelf(e.currentTarget, current === 0 ? "cat" : "game")}
            >
              {current === 0 ? "去猫窝" : "去游戏机"} →
            </button>
          ) : (
            <Passage href={item[3]}>
              {current === 1 ? "回到首页" : current === 2 ? "看看票根" : "去看作品"} →
            </Passage>
          )}
        </div>
        <small className="storage-note">
          {temporary
            ? "当前浏览器无法保存，离开后新发现可能丢失。"
            : unlocked
              ? "这间屋子会记住你的发现。九件纪念物凑齐后，关上灯就能拿到散场纪念票。"
              : "发现保存在本机。集齐游戏的三个结局，房间就能关灯放映。"}
        </small>
      </div>
    </div>
  );
}

export function Album({ slide, mask }: { slide: number; mask: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { pinned, temporary } = useWorld();
  const roll = photoRoll(mask);
  const n = roll.includes(slide) ? slide : 0;
  const index = roll.indexOf(n);
  const name = n < 3 ? photos[n] : keepsakes[n - 3][0];
  const move = (by: number) => {
    replaceOption("room", "photo-" + (roll[(index + by + roll.length) % roll.length] + 1));
    cue("spool");
  };
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (g) printPhoto(pens(g), n, 168, 64);
  }, [n]);
  function savePrint() {
    if (ref.current) savePhoto(ref.current, n, name);
  }
  return (
    <div className="album">
      <div key={n} className="print-card">
        <canvas
          className="postcard"
          width={168}
          height={64}
          ref={ref}
          aria-label={name}
          role="img"
        />
      </div>
      <div className="album-line">
        <button aria-label="上一张" onClick={() => move(-1)}>
          ←
        </button>
        <p aria-live="polite">
          {n < 3 ? name : "「" + name + "」"}{" "}
          <small>
            {index + 1} / {roll.length}
          </small>
        </p>
        <button aria-label="下一张" onClick={() => move(1)}>
          →
        </button>
      </div>
      {n >= 3 && <p className="print-story">{keepsakes[n - 3][1]}</p>}
      <div className="deck-row film-roll">
        {roll.map((i) => (
          <button
            key={i}
            aria-pressed={n === i}
            onClick={() => replaceOption("room", "photo-" + (i + 1))}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
      <div className="deck-row print-buttons">
        <button
          onClick={() => {
            remember({ pinned: pinned === n ? -1 : n });
            cue("found");
          }}
          aria-pressed={pinned === n}
        >
          {pinned === n ? "从墙上取下" : "挂到墙上"}
        </button>
        <button onClick={savePrint}>保存像素相片 ↓</button>
      </div>
      <small role="status">
        {pinned === n ? "已挂在唱片机上方，第二个夹子。" : ""}
        {temporary ? "这次选择仅在本页有效。" : ""}
      </small>
    </div>
  );
}

export function Calendar({ selected }: { selected: number }) {
  const now = new Date();
  const today = now.getFullYear() * 12 + now.getMonth();
  const [page, set] = useState<number | null>(null);
  const last = historyDays.length - 1;
  const day = historyDays[selected] ?? historyDays[last];
  const focus = new Date(day.date + "T12:00:00");
  const month = page ?? focus.getFullYear() * 12 + focus.getMonth();
  const date = new Date(Math.floor(month / 12), month % 12, 1);
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
  const inMonth = historyDays
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => d.date.startsWith(key + "-"));
  const visible = inMonth.find(({ i }) => i === selected) ?? inMonth.at(-1);
  const pos = visible?.i ?? -1;
  const entry = visible?.d;
  const select = (i: number) => {
    set(null);
    replaceOption("room", "calendar-" + historyDays[i].date);
    cue("spool");
  };
  function flip(to: number) {
    set(to);
    replaceOption("room", "calendar");
  }
  return (
    <div className="chronicle">
      <div className="deck-row">
        <button onClick={() => flip(month - 1)} aria-label="上个月">
          ←
        </button>
        <button onClick={() => flip(today)} title="回到本月">
          {date.getFullYear()} / {date.getMonth() + 1}　{month === today ? "本月" : "回本月"}
        </button>
        <button onClick={() => flip(month + 1)} aria-label="下个月">
          →
        </button>
      </div>
      <div className="desk-month" key={key}>
        {Array.from("日一二三四五六", (d) => (
          <b key={d}>{d}</b>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const item = inMonth.find(({ d }) => Number(d.date.slice(-2)) === i + 1);
          const props = {
            style: i === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined,
            "aria-current":
              today === month && now.getDate() === i + 1 ? ("date" as const) : undefined,
          };
          return item ? (
            <button
              key={i}
              {...props}
              aria-label={item.d.date + " " + item.d.title}
              aria-pressed={pos === item.i}
              onClick={() => select(item.i)}
            >
              {i + 1}
            </button>
          ) : (
            <span key={i} {...props}>
              {i + 1}
            </span>
          );
        })}
      </div>
      <div className="album-line history-keys">
        <button onClick={() => select(0)}>初版</button>
        <button disabled={pos <= 0} onClick={() => select(pos - 1)}>
          上一条
        </button>
        <button disabled={pos < 0 || pos === last} onClick={() => select(pos + 1)}>
          下一条
        </button>
        <button onClick={() => select(last)}>最近</button>
      </div>
      <div className="day-leaf" key={pos} aria-live="polite">
        {entry ? (
          <>
            <small>
              {entry.date}　/　{entry.commits.length ? "提交记录" : "制作手记"}　{pos + 1} /{" "}
              {last + 1}
            </small>
            <h3>{entry.title}</h3>
            <p>{entry.body}</p>
            <div className="day-links">
              {entry.commits.length ? (
                entry.commits.map(([hash, title]) => (
                  <Passage key={hash} href={"https://github.com/Nineu1124/myweb2/commit/" + hash}>
                    {title} · {hash.slice(0, 7)}
                  </Passage>
                ))
              ) : (
                <>
                  <Passage href="/notes/the-ninth-pixel/">读制作手记 →</Passage>
                  <Passage href="/projects/ninth-pixel/">看放映室的三个镜头 →</Passage>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <p>这个月没有建站记录。</p>
            <button onClick={() => select(last)}>翻到最近一页 →</button>
          </>
        )}
      </div>
    </div>
  );
}
