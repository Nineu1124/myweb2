import Link from "next/link";
import SectionShell from "../_components/SectionShell";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "NOTES",
  description: "nineu 的博客、技术笔记与随笔。",
  socialDescription: "把探索过程沉淀成下一次可以复用的坐标。",
  path: "/notes/",
});

// Published entries carry a real date and a real destination. Channels below
// them describe what the archive will hold — they stay arrow-less so nothing
// looks clickable that isn't.
const NOTES = [
  {
    slug: "how-this-ship-was-built",
    tag: "BUILD",
    date: "2026.07.27",
    dateTime: "2026-07-27",
    title: "这艘船是怎么造出来的",
    summary:
      "数 MB 的字体如何在构建时缩成按需子集、像素画为什么不该按摄影编码、星图怎么按真实恒星时旋转，" +
      "以及在 2GB 内存的机器上，帧预算为什么比字节预算更值钱。",
  },
] as const;

const CHANNELS = [
  {
    tag: "IDEA",
    note: "从灵感、原型到真实作品的过程",
    description: "记录问题如何被定义、方案如何被取舍，以及原型走向公开作品的关键节点。",
  },
  {
    tag: "LOG",
    note: "阶段复盘与不受格式限制的随笔",
    description: "保存构建之后仍值得回看的判断、失误与可复用方法。",
  },
] as const;

export default function NotesPage() {
  return (
    <SectionShell
      index="N-03"
      title="NOTES"
      kicker="SIGNAL ARCHIVE"
      description="博客、技术笔记和随笔。把探索过程沉淀成下一次可以复用的坐标。"
      tone="notes"
    >
      <div className="content-stack">
        <div className="content-heading-row page-intro-row">
          <div>
            <p className="content-label">ARCHIVE / CHANNELS</p>
            <h2>信号频道</h2>
          </div>
          <span className="placeholder-badge">RECORDING</span>
        </div>

        <div className="note-list">
          {NOTES.map((note, index) => (
            <Link key={note.slug} className="note-row note-row-link" href={`/notes/${note.slug}/`}>
              <span className="note-sequence">0{index + 1}</span>
              <div className="note-main">
                <p className="note-meta">
                  <span>{note.tag}</span>
                  <time dateTime={note.dateTime}>{note.date}</time>
                </p>
                <h2>{note.title}</h2>
                <p>{note.summary}</p>
              </div>
              <span className="note-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}

          {CHANNELS.map((channel, index) => (
            <article key={channel.tag} className="note-row">
              <span className="note-sequence">0{NOTES.length + index + 1}</span>
              <div className="note-main">
                <p className="note-meta">
                  <span>{channel.tag}</span>
                  <span>EDITORIAL TRACK</span>
                </p>
                <h2>{channel.note}</h2>
                <p>{channel.description}</p>
              </div>
            </article>
          ))}
        </div>

        <aside className="notes-manifesto">
          <span aria-hidden="true">“</span>
          <p>写下来，不只是为了记住，也是为了让下一个想法走得更远。</p>
        </aside>
      </div>
    </SectionShell>
  );
}
