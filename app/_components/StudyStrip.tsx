"use client";
import { useState, useLayoutEffect, useRef } from "react";
import { STUDY_IDS } from "../_lib/projects";
import { studies } from "../_lib/studies";
import { keepsakes, seeFrame, projectFrames } from "../_lib/memories";
import { paintStudy } from "../_lib/showcase";
import { ambientClock } from "../_lib/ambient";
import { cue } from "../_lib/score";
import { Passage } from "./Projection";
import { useWorld, remember } from "./World";

export function StudyStrip({ index }: { index: number }) {
  const [frame, setFrame] = useState(0);
  const { studies: progress, temporary } = useWorld();
  const id = STUDY_IDS[index];
  const { scenes } = studies[id];
  const seen = projectFrames(progress, index) | 1;
  const complete = seen === 7;
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = canvas.current!;
    const paint = paintStudy(c, id, frame);
    if (paint) return ambientClock(c, 9, paint);
  }, [id, frame]);
  function reveal(i: number) {
    const next = seeFrame(seeFrame(progress, index, 0), index, i);
    if (next !== progress) remember({ studies: next });
    setFrame(i);
    cue(!complete && projectFrames(next, index) === 7 ? "found" : "spool");
  }
  return (
    <section className="study-strip" aria-label="作品的三个镜头">
      <div className="study-window enhanced">
        <canvas
          key={frame}
          role="img"
          aria-label={scenes[frame][1]}
          width={360}
          height={120}
          ref={canvas}
        />
      </div>
      <div
        role="group"
        aria-label="切换镜头"
        className="study-keys enhanced"
        onKeyDown={(e) => {
          if (e.altKey || e.metaKey || e.ctrlKey || !["ArrowLeft", "ArrowRight"].includes(e.key))
            return;
          e.preventDefault();
          const i =
            (Number((e.target as HTMLButtonElement).value) + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
          e.currentTarget.querySelectorAll("button")[i].focus();
          reveal(i);
        }}
      >
        {scenes.map(([label], i) => (
          <button
            data-own-sound=""
            value={i}
            key={i}
            aria-pressed={frame === i}
            aria-controls={"scene-" + i}
            data-seen={!!(seen & (1 << i))}
            onClick={() => reveal(i)}
          >
            <small>{String(i + 1).padStart(2, "0")}</small>
            {label}
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="study-caption" aria-live="polite" aria-atomic="true">
        {scenes.map(([label, , title, text], i) => (
          <div key={label} data-current={frame === i} id={"scene-" + i}>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div className="study-reward enhanced" role="status">
        {complete ? (
          temporary ? (
            "三个镜头都看过了。当前浏览器无法保存纪念物。"
          ) : (
            <>
              <span>房间的木架上多了「{keepsakes[index + 3][0]}」</span>
              <Passage href="/about/#room">回屋看看 →</Passage>
              <Passage href={"/about/?room=photo-" + (7 + index) + "#room"}>翻开相片 →</Passage>
            </>
          )
        ) : (
          <span>点亮三个镜头，给房间带一件纪念物。　{seen === 1 ? 1 : 2} / 3</span>
        )}
      </div>
    </section>
  );
}
