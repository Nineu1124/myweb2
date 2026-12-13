import { createPageMetadata } from "../_lib/site-metadata";
import { Passage } from "../_components/Projection";
import SectionShell from "../_components/SectionShell";
import { Emblem } from "../_components/Emblem";
import { Margin } from "../_components/Print";
import { OriginLink } from "../_components/NextScene";
export const metadata = createPageMetadata({
  title: "笔记",
  description: "nineu 的开发笔记，记录个人网站的实现、实验和设计取舍。",
  socialDescription: "放映室制作手记，一颗像素的去向。",
  path: "/notes/",
});
export default function Notes() {
  const href = "/notes/the-ninth-pixel/";
  return (
    <SectionShell tone="notes" description="写写这个网站是怎么做出来的。">
      <article className="cut">
        <div className="cut-copy">
          <div className="meta">
            <time dateTime="2026-12-13">2026.12.13</time>　/　放映室制作手记
          </div>
          <h2>
            <Passage className="anchor" href={href}>
              第九颗像素逃到哪里去了
            </Passage>
          </h2>
          <p>
            一个坐不住的句号、一台爱撒谎的放映机，还有一位从不买票的观众。这个网站里的小机关是怎么做出来的？
          </p>
          <div className="actions">
            <Passage className="action" href={href}>
              读这篇笔记 →
            </Passage>
            <OriginLink />
          </div>
        </div>
        <div className="edge">
          <Emblem kind="book" />
          <Margin>我把其中一个线索写进了最后一段。想自己找的话，读到第三节就好。</Margin>
        </div>
      </article>
    </SectionShell>
  );
}
