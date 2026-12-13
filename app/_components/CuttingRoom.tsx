"use client";
import { useRef, useState } from "react";
import { ReelFoot, ReelHeader } from "./SectionShell";
import { Dialog, Passage, useProjection } from "./Projection";
import { FilmFrame } from "./FilmFrame";
import { collect, useTickets, clearTickets } from "./Tickets";
import { advance, aligned, allTickets, has, tickets, initialOffsets } from "../_lib/tickets";
import { Margin } from "./Print";

const clues = [
  ["替身演员", "有人借走了九宫格的一角。", "看看首页的作者批注。打开它，再检查名字旁边的空格。"],
  ["夜班观众", "有谁一直在看你？", "回到放映室，敲一下太阳或月亮。"],
  ["剪辑师", "这束光没有接上。", "移动胶片，直到三个刻度都回到中央。"],
];
const names = ["左", "中", "右"];
const repaired = [0, 0, 0];
export default function CuttingRoom() {
  const [edit, setOffsets] = useState<number[] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState("");
  const [hint, setHint] = useState(false);
  const { mask, temporary, sessionOnly } = useTickets();
  const { ready, proof } = useProjection();
  const restored = edit === null && has(mask, "splice");
  const offsets = edit ?? (restored ? repaired : initialOffsets);
  const finished = aligned(offsets);
  const log = useRef<HTMLHeadingElement>(null);
  function turn(i: number) {
    const next = advance(offsets, i);
    setOffsets(aligned(next) ? null : next);
    setMistakes((n) => n + 1);
    setNotice("");
    if (aligned(next)) collect("splice");
  }
  const count = tickets.filter((id) => has(mask, id)).length;
  return (
    <div className="inside">
      <ReelHeader active="archive" />
      <main className="cutting" id="main" tabIndex={-1}>
        <div className="cut-head">
          <div>
            <div className="meta">N–1124　/　EDIT ROOM</div>
            <h1>剪辑台</h1>
          </div>
          <Passage href="#tickets" className="ticket-link">
            票根夹　<span key={count}>{count} / 3 ↓</span>
          </Passage>
        </div>
        <section
          id="splice"
          aria-label="接回被剪掉的一帧"
          className={"editor" + (finished ? " repaired" : "")}
          tabIndex={-1}
        >
          <div className="perforations" />
          <div className="lightbox">
            <FilmFrame offsets={offsets} />
            <div className="strip-buttons enhanced">
              {offsets.map((offset, i) => (
                <button
                  key={i}
                  disabled={finished}
                  onClick={() => turn(i)}
                  aria-label={names[i] + "段胶片，" + ["已对齐", "偏低", "偏高"][offset]}
                >
                  <span>
                    <i style={{ top: [50, 70, 30][offset] + "%" }} />
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="perforations" />
          <div className="dial-row enhanced">
            {offsets.map((offset, i) => (
              <button
                data-offset={offset}
                className={offset === 0 ? "in-place" : ""}
                key={i}
                disabled={finished}
                onClick={() => turn(i)}
              >
                <i aria-hidden="true" />
                {names[i]}卷 <span>{["正位", "偏低", "偏高"][offset]}</span>
              </button>
            ))}
          </div>
        </section>
        <div className="instructions">
          <div aria-live="polite">
            {restored && !mistakes ? (
              <p>胶片还在上次接好的位置。第 03 张票根已经收好了。</p>
            ) : finished ? (
              <p className="red">接上了！镜头里多了一个演员。你拿到了第 03 张票根。</p>
            ) : (
              <p>点击任意一段胶片，让放映机的光束重新连起来。</p>
            )}
          </div>
          <div className="tool-keys enhanced">
            {!finished && (
              <button onClick={() => setHint((v) => !v)} aria-expanded={hint}>
                {hint ? "收起提示" : "要个提示"}
              </button>
            )}
            <button
              onClick={() => {
                setOffsets(initialOffsets);
                setMistakes(0);
                setHint(false);
              }}
            >
              重新剪辑
            </button>
          </div>
        </div>
        {hint && !finished && (
          <p className="clue">
            每一卷有三个位置。
            {offsets.map((n, i) =>
              n ? names[i] + "卷再按" + (3 - n) + "次。" : names[i] + "卷已经对齐。",
            )}
          </p>
        )}
        {mistakes >= 9 && !finished && (
          <button
            className="action"
            onClick={() => {
              setOffsets(null);
              setNotice("");
              collect("splice");
            }}
          >
            请放映员帮我对齐
          </button>
        )}
        <Margin>
          放映机唠叨了一个晚上。它说，第九格没有出现在任何一帧里。把这三段接起来，替我看看。
        </Margin>
        {!ready && (
          <p className="clue">
            开启 JavaScript 就能操作剪辑台。作品、笔记与联系方式始终可以从页脚打开。
          </p>
        )}
        <section className="tickets" id="tickets">
          <h2 ref={log} tabIndex={-1}>
            票根夹　<small>{count} / 3</small>
          </h2>
          <p>
            {allTickets(mask)
              ? "三张票都在了。灯已经暗下来，入场吧。"
              : "点开空票根下的提示，集齐三张就能入场。"}
          </p>
          <div className="tickets-row">
            {tickets.map((id, i) => {
              const punched = has(mask, id);
              return (
                <article className={punched ? "punched" : ""} key={id}>
                  <div className="stub">
                    <span>NO. {String(i + 1).padStart(2, "0")}</span>
                    <b>{punched ? clues[i][0] : "? ? ?"}</b>
                    <i aria-hidden="true" />
                  </div>
                  {punched ? (
                    <p>已收集</p>
                  ) : (
                    <details>
                      <summary>{clues[i][1]}</summary>
                      <p>{clues[i][2]}</p>
                      {id === "pixel" ? (
                        <Passage href="/?view=proof#pixel">
                          {proof ? "去看看空格 →" : "翻到 B 面看空格 →"}
                        </Passage>
                      ) : id === "moon" ? (
                        <Passage href="/#orb">去看看天空 →</Passage>
                      ) : (
                        <a href="#splice">去接胶片 ↑</a>
                      )}
                    </details>
                  )}
                </article>
              );
            })}
          </div>
          {allTickets(mask) && (
            <Passage href="/archive/after-hours/" className="action premiere">
              放映午夜场 →
            </Passage>
          )}
          <div className="privacy">
            <span role="status">
              {notice ||
                (temporary
                  ? "未能保存，跨页后票根可能消失。"
                  : sessionOnly
                    ? "票根仅在当前标签页内有效。"
                    : "只在本机保存票根。")}
            </span>
            {mask !== 0 && (
              <button aria-haspopup="dialog" onClick={() => setConfirm(true)}>
                清空票根
              </button>
            )}
          </div>
        </section>
      </main>
      <ReelFoot active="archive" />
      {ready && confirm && (
        <Dialog code="N–1124 / RESET" title="清空票根？" onDismiss={() => setConfirm(false)}>
          <p>三张票根的收集进度将会清除。午夜场会重新上锁。</p>
          <div className="actions">
            <button className="action" data-first onClick={() => setConfirm(false)}>
              取消
            </button>
            <button
              className="red"
              onClick={() => {
                setNotice(
                  clearTickets() ? "本机票根已清空。" : "未能确认删除，请检查浏览器存储设置。",
                );
                setOffsets(null);
                setConfirm(false);
                setHint(false);
                setMistakes(0);
                log.current?.focus({ preventScroll: true });
              }}
            >
              确认清空
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
