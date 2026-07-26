import type { Metadata } from "next";
import Link from "next/link";
import LogoMark from "./_components/LogoMark";
import LostLogNote from "./_components/LostLogNote";
import "./styles/not-found.css";

export const metadata: Metadata = {
  title: "404 · SIGNAL LOST",
  description: "坐标未知：请求的页面不在任何已知世界。",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="lost-space" aria-labelledby="lost-title">
      <div className="lost-static" aria-hidden="true" />

      <section className="lost-panel">
        <LogoMark className="lost-mark" />
        <p className="lost-code">ERR // 404</p>
        <h1 id="lost-title">
          SIGNAL LOST<b aria-hidden="true">_</b>
        </h1>
        <p className="lost-copy">此坐标不在任何已知世界的航图上，页面不存在。</p>

        <div className="lost-terminal" aria-hidden="true">
          <span style={{ "--line-index": 0 } as React.CSSProperties}>
            &gt; locate --coordinate current
          </span>
          <span style={{ "--line-index": 1 } as React.CSSProperties}>
            [scan] soup .......... no echo
          </span>
          <span style={{ "--line-index": 2 } as React.CSSProperties}>
            [scan] horizon ....... no echo
          </span>
          <span style={{ "--line-index": 3 } as React.CSSProperties}>
            [scan] fog / chess ... no echo
          </span>
          <span style={{ "--line-index": 4 } as React.CSSProperties}>
            $ drift detected // beacon ready
          </span>
        </div>

        <Link className="lost-beacon" href="/">
          <i aria-hidden="true" />
          呼叫救援信标 → 返回母舰
        </Link>

        <LostLogNote />
      </section>

      <p className="lost-footnote" aria-hidden="true">
        N-1124 // DEEP FIELD RESCUE CHANNEL
      </p>
    </main>
  );
}
