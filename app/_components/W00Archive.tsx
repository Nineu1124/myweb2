"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readShipLog, subscribeShipLog, type ShipLogSnapshot } from "../_lib/ship-log";
import LogoMark from "./LogoMark";
import RouteReady from "./RouteReady";

/**
 * W-00 — the unnamed world. Canon: the ninth pixel that left the grid; a
 * signal still being recorded.
 *
 * Gating happens HERE, not at the route: the static HTML (and any visitor who
 * guesses the URL) renders the LOCKED state, because the server snapshot of
 * the ship's log is null and a log without the egg stays null-equivalent. Only
 * a browser whose own localStorage carries the beacon resolves the archive.
 * Nothing is fetched and nothing is sent — the "decryption" is a local fact.
 */
const RECORD_ROWS = [
  ["00.1", "信号首次被听见的那一天", "REC"],
  ["00.2", "一颗像素离开 3×3 网格的轨迹", "REC"],
  ["00.3", "尚未命名，因为还在发生", "LIVE"],
] as const;

export default function W00Archive() {
  const log = useSyncExternalStore(
    subscribeShipLog,
    readShipLog,
    () => null as ShipLogSnapshot | null,
  );
  const unlocked = log?.eggFound === true;

  return (
    <main className={`w00-space${unlocked ? " is-unlocked" : ""}`} aria-labelledby="w00-title">
      <RouteReady />
      <div className="w00-static" aria-hidden="true" />

      <section className="w00-panel">
        <header className="w00-head">
          <p className="w00-eyebrow">
            UNNAMED WORLD <i aria-hidden="true" /> N1124 / ··.···
          </p>
          <h1 id="w00-title">W-00</h1>
          <p className="w00-sub">{unlocked ? "仍在记录中的信号" : "SIGNAL LOCKED"}</p>
        </header>

        <div className="w00-mark" aria-hidden="true">
          <LogoMark className="w00-logo" />
        </div>

        {unlocked ? (
          <>
            <div className="w00-terminal" aria-label="W-00 档案">
              <span>{"> tune /signal/w-00 --clearance beacon"}</span>
              <span>[ok] 信标核对通过 // 本机日志持有 W-00 记录</span>
              <span>[ok] 这颗像素在 1124 被第一次点亮</span>
              <span>$ record --append // 世界还没有名字，先记下来</span>
            </div>
            <ol className="w00-records">
              {RECORD_ROWS.map(([code, text, state]) => (
                <li key={code}>
                  <small>{code}</small>
                  <span>{text}</span>
                  <b data-live={state === "LIVE" ? "true" : undefined}>{state}</b>
                </li>
              ))}
            </ol>
            <p className="w00-footnote">
              这条记录只存在于你自己的浏览器里。清除航行日志，它会回到未被听见的状态。
            </p>
          </>
        ) : (
          <>
            <div className="w00-terminal" aria-label="W-00 状态">
              <span>{"> tune /signal/w-00"}</span>
              <span>[..] 搜索信标 ······</span>
              <span>[no] 本机日志没有 W-00 的记录</span>
              <span>$ hint // 在驾驶舱里输入这艘船的编号</span>
            </div>
            <p className="w00-footnote">这个频道只对听见过信号的船员开放。</p>
          </>
        )}

        <Link className="w00-return" href="/">
          [返回]::bridge()
        </Link>
      </section>
    </main>
  );
}
