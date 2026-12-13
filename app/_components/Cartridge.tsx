"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  connected,
  dirs,
  endings,
  map,
  rotate,
  startBoard,
  startRun,
  step,
  tapeCount,
  type Run,
} from "../_lib/cartridge";
import { pens } from "../_lib/art";
import { cue } from "../_lib/score";
import { sequence } from "../_lib/motion";
import { useWorld, remember } from "./World";
import { PrintView } from "./Studio";
import { Passage, replaceOption } from "./Projection";

const key = "nineu.zero.v1";
type Stage = "wire" | "escape" | "phone" | "end";
const fresh = { stage: "wire" as Stage, board: startBoard, run: startRun, ending: 0 };
function load() {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
    const s = data?.run;
    if (
      ["wire", "escape", "phone", "end"].includes(data?.stage) &&
      Array.isArray(data.board) &&
      data.board.length === 9 &&
      data.board.every((n: number) => [3, 5, 6, 9, 10, 12].includes(n)) &&
      Number.isInteger(s?.x) &&
      Number.isInteger(s?.y) &&
      map[s.y]?.[s.x] &&
      map[s.y][s.x] !== "#" &&
      [0, 1, 2, 3].includes(s.tapes) &&
      [0, 1, 2].includes(data.ending)
    )
      return data as typeof fresh;
  } catch {}
  return fresh;
}

function Wires({
  board,
  set,
  next,
}: {
  board: number[];
  set: (b: number[]) => void;
  next: () => void;
}) {
  const { lit, solved } = connected(board);
  const [hint, help] = useState(false);
  const drag = useRef(-1);
  const moved = useRef(false);
  function change(b: number[]) {
    cue(connected(b).solved ? "found" : "wire");
    set(b);
  }
  function drop(target: number) {
    const from = drag.current;
    drag.current = -1;
    if (from === target || target < 0 || from < 0) return;
    moved.current = true;
    const b = board.slice();
    [b[from], b[target]] = [b[target], b[from]];
    change(b);
  }
  return (
    <>
      <p>「喂？我在片名里……」信号断了。把左上角的线接到右下角。</p>
      <div
        className="patchbay"
        onPointerMove={(e) => {
          if (drag.current < 0) return;
          const target = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>("[data-slot]");
          for (const b of e.currentTarget.querySelectorAll("[data-slot]"))
            b.classList.toggle("drop-zone", b === target && b !== e.target);
        }}
        onPointerCancel={(e) => {
          e.currentTarget.querySelector(".drop-zone")?.classList.remove("drop-zone");
          drag.current = -1;
        }}
        onPointerUp={(e) => {
          e.currentTarget.querySelector(".drop-zone")?.classList.remove("drop-zone");
          const tile = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>("[data-slot]");
          drop(tile ? Number(tile.dataset.slot) : -1);
        }}
      >
        {board.map((mask, i) => (
          <button
            key={i}
            data-slot={i}
            onKeyDown={(e) => {
              if (!e.shiftKey) return;
              const dir = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key);
              if (dir < 0) return;
              e.preventDefault();
              const dest = i + [-3, 1, 3, -1][dir];
              if (dest < 0 || dest > 8 || Math.abs((i % 3) - (dest % 3)) > 1) return;
              drag.current = i;
              drop(dest);
              e.currentTarget.parentElement
                ?.querySelector<HTMLButtonElement>('[data-slot="' + dest + '"]')
                ?.focus();
            }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              drag.current = i;
              moved.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            aria-label={
              "线路 " +
              (i + 1) +
              "　" +
              dirs.map((d, j) => (mask & d ? "上右下左"[j] : "")).join("") +
              (lit.includes(i) ? " 已通电" : "")
            }
            className={lit.includes(i) ? "lit" : ""}
            onClick={(e) => {
              if (e.detail && moved.current) {
                moved.current = false;
                return;
              }
              change(board.map((v, k) => (k === i ? rotate(v) : v)));
            }}
          >
            <span key={mask} aria-hidden="true">
              {dirs.map((d, j) => (mask & d ? <i key={j} className={"wire w" + j} /> : null))}
              <i className="jack" />
            </span>
          </button>
        ))}
      </div>
      <p role="status" className="game-status">
        {solved
          ? "接通了。小红点从格子里掉了出来。"
          : hint
            ? "复位后按右、左、右走完三排。按住 Shift 加方向键也能交换相邻两格。"
            : "点一下旋转，拖动两格交换位置。"}
      </p>
      <div className="deck-row">
        <button
          onClick={() => {
            set(startBoard);
            cue("press");
          }}
        >
          复位
        </button>
        {solved ? (
          <button className="shine-key" onClick={next}>
            带它出去 →
          </button>
        ) : (
          <button onClick={() => help(!hint)}>{hint ? "收起提示" : "要个提示"}</button>
        )}
      </div>
    </>
  );
}
function MazeCanvas({ run }: { run: Run }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef(run);
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext("2d");
    if (!g) return;
    const { box, dot, sprite } = pens(g);
    const old = last.current;
    last.current = run;
    return sequence(4, 105, (i) => {
      box(0, 0, 169, 91, "#100e1d");
      map.forEach((row, y) =>
        [...row].forEach((tile, x) => {
          const a = x * 13,
            b = y * 13;
          if (tile === "#") {
            box(a, b, 13, 13, "#2e2944");
            box(a, b, 13, 2, "#655071");
            box(a, b + 11, 13, 2, "#1d192f");
            box(a + 1, b + 3, 2, 6, "#463951");
            dot(a + 10, b + 3, "#9880a3");
          } else if (tile === ">") {
            sprite(
              a + 2,
              b + 3,
              ["   x   ", "   xx  ", "xxxxxx ", "xxxxxxx", "xxxxxx ", "   xx  ", "   x   "],
              { x: "#85ffe0" },
            );
          } else if (tile === "T" && !(run.tapes & (x === 1 ? 1 : 2))) {
            sprite(
              a + 1,
              b + 3,
              [
                "yyyyyyyyyyy",
                "yy       yy",
                "y  y   y  y",
                "yy       yy",
                "yyyyyyyyyyy",
                "yy       yy",
                "yyyyyyyyyyy",
              ],
              { y: "#ffd384" },
            );
          } else dot(a + 6, b + 6, "#79647b");
        }),
      );
      const x = (old.x + ((run.x - old.x) * i) / 4) * 13 + 2,
        y = (old.y + ((run.y - old.y) * i) / 4) * 13 + 1 - Math.sin((i * Math.PI) / 4) * 2;
      sprite(
        x,
        y,
        [
          "ppppppppp",
          "prrrrrrrr",
          "rrkrrrkrr",
          "rrkrrrkrr",
          "rrkrrrkrr",
          "rrrrrrrrr",
          "rrrrrrrrr",
          " r     r ",
          " pp    pp",
        ],
        { p: "#ffeed0", r: "#ff736b", k: "#171421" },
      );
    });
  }, [run]);
  return (
    <canvas
      className="maze"
      width={169}
      height={91}
      ref={ref}
      aria-label="向右侧发光的出口前进，两盘磁带在下方的岔路里"
    />
  );
}
const moves = [
  [0, -1, "上", "↑"],
  [-1, 0, "左", "←"],
  [0, 1, "下", "↓"],
  [1, 0, "右", "→"],
] as const;
function Escape({ run, move }: { run: Run; move: (x: number, y: number) => void }) {
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const i = ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"].indexOf(e.key);
      const j = i < 0 ? ["w", "a", "s", "d"].indexOf(e.key.toLowerCase()) : i;
      if (j < 0) return;
      e.preventDefault();
      move(moves[j][0], moves[j][1]);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [move]);
  return (
    <>
      <p>「按方向键去右边。绕点路，帮我找两盘磁带。」</p>
      <MazeCanvas run={run} />
      <div className="meter-label" role="status">
        磁带　{tapeCount(run.tapes)} / 2
        <span>
          {run.x} , {run.y}　<span className="sr">可往</span>
          {moves
            .filter(([x, y]) => step(run, x, y) !== run)
            .map((m) => m[2])
            .join(" ")}
        </span>
      </div>
      <div className="dpad">
        {moves.map(([dx, dy, label, s]) => (
          <button key={label} aria-label={"向" + label} onClick={() => move(dx, dy)}>
            {s}
          </button>
        ))}
      </div>
    </>
  );
}
export function Cartridge() {
  const [state, set] = useState(load);
  const { stage, run, board, ending } = state;
  const { endings: seen, temporary } = useWorld();
  const heading = useRef<HTMLDivElement>(null);
  const previous = useRef(stage);
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {}
    if (previous.current !== stage) {
      previous.current = stage;
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest("dialog")?.scrollTo(0, 0);
    }
  }, [stage, state]);
  const move = useCallback(
    (dx: number, dy: number) => {
      const position = step(run, dx, dy);
      if (position === run) {
        cue("fault");
        return;
      }
      const phone = map[position.y][position.x] === ">";
      cue(phone ? "ring" : position.tapes !== run.tapes ? "found" : "jump");
      set((old) => ({ ...old, run: position, stage: phone ? "phone" : "escape" }));
    },
    [run],
  );
  function pick(i: number) {
    cue("finish");
    remember({ endings: seen | (1 << i) });
    set({ ...state, stage: "end", ending: i });
  }
  const titles = {
    wire: "01　断线",
    escape: "02　逃跑的像素",
    phone: "03　电话那头",
    end: "结局 0" + (ending + 1) + "　" + endings[ending][0],
  };
  return (
    <div className="cartridge" data-own-sound="">
      <div className="meter-label" aria-live="polite" tabIndex={-1} ref={heading}>
        {titles[stage]}
        <span>结局　{endings.map((_, i) => (seen & (1 << i) ? "■" : "□")).join(" ")}</span>
      </div>
      <div key={stage} className="game-frame">
        {stage === "wire" && (
          <Wires
            board={board}
            set={(b) => set({ ...state, board: b })}
            next={() => {
              cue("jump");
              set({ ...state, stage: "escape", run: startRun });
            }}
          />
        )}
        {stage === "escape" && <Escape run={run} move={move} />}
        {stage === "phone" && (
          <>
            <div className="receiver" aria-hidden="true">
              <i />
              <b />
            </div>
            <p>「你听得见吗？我是第九格。它不在的时候，我也可以是一扇窗。」</p>
            <p className="game-status">听筒里又传来一声猫叫。你决定……</p>
            <div className="phone-keys">
              {["把小红点送回去", "剪断回线，让它搭车", "把两盘磁带一起放进去"].map((s, i) => (
                <button key={i} disabled={i === 2 && run.tapes !== 3} onClick={() => pick(i)}>
                  {i + 1}　{s}
                  {i === 2 && run.tapes !== 3 ? " (" + tapeCount(run.tapes) + "/2)" : ""}
                </button>
              ))}
            </div>
          </>
        )}
        {stage === "end" && (
          <>
            <PrintView
              phase={ending === 0 ? "night" : ending === 1 ? "dusk" : "dawn"}
              view={ending}
              cat={ending === 2}
            />
            <p>{endings[ending][1]}</p>
            <p className="game-status">
              {seen === 7
                ? "三个结局都在相册里了。回房间，试试关灯放映。"
                : ["电脑上亮起了归位灯。", "窗外的末班车开动了。", "唱片架上多了《猫的二重奏》。"][
                    ending
                  ]}
            </p>
            <button
              className="print-link"
              onClick={() => replaceOption("room", "photo-" + (10 + ending))}
            >
              翻开结局相片 →
            </button>
            {temporary && <p>这个结局仅保留在当前页面。</p>}
            {ending === 0 ? (
              <Passage className="cat-route" href="/#pixel">
                回片名旁看看 →
              </Passage>
            ) : (
              <button
                className="cat-route"
                onClick={() => {
                  cue("spool");
                  replaceOption("room", ending === 1 ? "photo-2" : "record");
                }}
              >
                {ending === 1 ? "翻到末班车的相片 →" : "去房间听唱片 →"}
              </button>
            )}
            <div className="deck-row">
              <button onClick={() => set({ ...state, stage: "phone" })}>重拨电话</button>
              <button onClick={() => set({ ...state, stage: "escape", run: startRun })}>
                重走迷宫
              </button>
            </div>
          </>
        )}
      </div>
      {stage !== "wire" && (
        <button
          className="rewind"
          onClick={() => {
            cue("side");
            set(fresh);
          }}
        >
          ↶　从头再玩
        </button>
      )}
    </div>
  );
}
