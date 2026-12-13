"use client";
import { useState } from "react";
import { FilmFrame } from "./FilmFrame";
import { ReelHeader } from "./SectionShell";
import { Passage } from "./Projection";
import { useTickets } from "./Tickets";
import { allTickets } from "../_lib/tickets";
import { Emblem } from "./Emblem";
import { NextScene } from "./NextScene";
import { remember, useWorld } from "./World";

const lines = [
  ["放映机", "本片共有八名演员。请第九位观众回到座位上。"],
  ["第九格", "可是，我每晚都在那束光里站着。"],
  ["放映机", "摄影机里没有你。只有一扇门，还有一轮月亮。"],
  ["第九格", "你试着把灯关掉。"],
  ["第九格", "看见我了吧？我一直坐在你旁边。"],
];
export default function Midnight() {
  const { mask } = useTickets();
  const [frame, setFrame] = useState(0);
  const { screened } = useWorld();
  const last = frame === lines.length - 1;
  const unlocked = allTickets(mask);
  function show(i: number) {
    setFrame(i);
    if (unlocked && i === lines.length - 1 && !screened) remember({ screened: true });
  }
  return (
    <div className="inside">
      <ReelHeader showSwitch={false} />
      <main className="cutting midnight" id="main" tabIndex={-1}>
        <div className="meta">N–1124　/　AFTER HOURS</div>
        <h1>午夜场</h1>
        {unlocked ? (
          <section
            aria-label="第九位观众"
            onKeyDown={(e) => {
              if (e.altKey || e.ctrlKey || e.metaKey) return;
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                show(Math.min(4, Math.max(0, frame + (e.key === "ArrowRight" ? 1 : -1))));
              }
            }}
          >
            <div className="perforations" />
            <FilmFrame scene={frame} />
            <div className="perforations" />
            <div className="subtitles" aria-live="polite" aria-atomic="true">
              <div className="meta">
                {String(frame + 1).padStart(2, "0")} / 05　 {lines[frame][0]}
              </div>
              <p key={frame}>{lines[frame][1]}</p>
            </div>
            <div className="actions">
              <button disabled={frame === 0} onClick={() => show(frame - 1)}>
                ← 上一帧
              </button>
              <button className="action" onClick={() => show(last ? 0 : frame + 1)}>
                {last ? "再放一次" : frame === 3 ? "关灯" : "下一帧 →"}
              </button>
              {last && <Passage href="/">散场，回首页 →</Passage>}
            </div>
            {last && (
              <>
                <Passage className="cat-route film-print" href="/about/?room=photo-6#room">
                  相册里多了一张「最后一排」 →
                </Passage>
                <NextScene kind="game" />
              </>
            )}
          </section>
        ) : (
          <div className="locked">
            <Emblem kind="ninth-pixel" decoration />
            <h2>座位还空着。</h2>
            <p>凑齐三张票根，午夜场才会开门。</p>
          </div>
        )}
        <Passage className="return" href="/archive/#tickets">
          ← 回剪辑台
        </Passage>
      </main>
    </div>
  );
}
