import type { Metadata } from "next";
import SectionShell from "../_components/SectionShell";

export const metadata: Metadata = {
  title: "NOTES",
  description: "nineu 的博客、技术笔记与随笔。",
};

const NOTES = [
  { date: "0000.00.00", tag: "BUILD", title: "首篇技术笔记将在这里出现", summary: "记录一个问题如何被拆解、验证与解决。" },
  { date: "0000.00.00", tag: "IDEA", title: "把零散想法变成可执行方案", summary: "从灵感、原型到真实作品的过程记录。" },
  { date: "0000.00.00", tag: "LOG", title: "阶段复盘与随笔占位", summary: "保留一块不被格式限制的长期书写空间。" },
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
            <p className="content-label">ARCHIVE / DRAFT MODE</p>
            <h2>最近记录</h2>
          </div>
          <span className="placeholder-badge">文章待发布</span>
        </div>

        <div className="note-list">
          {NOTES.map((note, index) => (
            <article key={note.title} className="note-row">
              <span className="note-sequence">0{index + 1}</span>
              <div className="note-main">
                <p className="note-meta">
                  <time>{note.date}</time>
                  <span>{note.tag}</span>
                </p>
                <h2>{note.title}</h2>
                <p>{note.summary}</p>
              </div>
              <span className="note-arrow" aria-hidden="true">↗</span>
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
