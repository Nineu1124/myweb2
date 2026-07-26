import type { Metadata } from "next";
import SectionShell from "../_components/SectionShell";

export const metadata: Metadata = {
  title: "NOTES",
  description: "nineu 的博客、技术笔记与随笔。",
  openGraph: { title: "NOTES · nineu", description: "把探索过程沉淀成下一次可以复用的坐标。" },
};

// A designed empty state, not three fake articles: the archive states what it
// will hold and shows one honest in-progress entry, with no dead arrows
// pretending to be links.
const CHANNELS = [
  { tag: "BUILD", note: "一个问题如何被拆解、验证与解决" },
  { tag: "IDEA", note: "从灵感、原型到真实作品的过程" },
  { tag: "LOG", note: "阶段复盘与不受格式限制的随笔" },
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
          {CHANNELS.map((channel, index) => (
            <article key={channel.tag} className="note-row">
              <span className="note-sequence">0{index + 1}</span>
              <div className="note-main">
                <p className="note-meta">
                  <span>{channel.tag}</span>
                  <span>CHANNEL OPEN</span>
                </p>
                <h2>{channel.note}</h2>
                <p>该频道的首条记录正在撰写。</p>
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
