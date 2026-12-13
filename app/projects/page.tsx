import { Margin } from "../_components/Print";
import { Passage } from "../_components/Projection";
import SectionShell from "../_components/SectionShell";
import { Emblem } from "../_components/Emblem";
import { LabelArt } from "../_components/LabelArt";
import { featured, experiment, STUDY_IDS } from "../_lib/projects";
import { cases } from "../_lib/cases";
import { OriginLink, NextScene } from "../_components/NextScene";
import { createPageMetadata } from "../_lib/site-metadata";
import "../styles/shelf.css";

export const metadata = createPageMetadata({
  title: "作品集",
  description:
    "nineu 的六张作品卡带，收录 Tsukiori、白帆湾、Lodestar、深渊远征、小钉 AI 和第九格放映室，以及开源贡献和网页原型。",
  socialDescription: "从桌面工作台到海港解谜，翻一翻我的作品架。",
  path: "/projects/",
});

const contributions = [
  ["6", "给 Codex 轨迹加上回放调试器", "按步骤回看一次任务执行，找出从哪里开始走偏。"],
  ["4", "处理壁纸上传时的文件名", "整理文件名，检查图片类型和大小，让上传的壁纸能安全保存。"],
];

export default function Projects() {
  const proto = cases.echoes;
  return (
    <SectionShell
      tone="projects"
      front={
        <header className="shelf-top">
          <div>
            <div className="meta">N-01　/　PROJECTS</div>
            <h1>作品集</h1>
          </div>
          <div className="shelf-props enhanced">
            {STUDY_IDS.map((id) => (
              <Emblem key={id} kind={id} />
            ))}
          </div>
        </header>
      }
    >
      <section aria-label="六张作品卡带" className="shelf">
        {featured.map((p, i) => {
          const entry = cases[p.id];
          const [label, href] = entry.primary;
          return (
            <article key={p.id} id={p.id} className="work" tabIndex={-1}>
              <div className="cart-case">
                <Passage
                  href={"/projects/" + p.id + "/"}
                  className="work-open"
                  aria-label={p.title + " · 作品详情"}
                >
                  <div className="cart-ribs" aria-hidden="true">
                    <i />
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <i />
                  </div>
                  <div className="cart-print">
                    <LabelArt id={p.id} />
                  </div>
                  <div className="cart-text">
                    <div className="cart-genre">
                      <span>{p.type}</span>
                      <span>{p.status}</span>
                    </div>
                    <h2>
                      {p.title}
                      <span aria-hidden="true">→</span>
                    </h2>
                    <p>{p.description}</p>
                  </div>
                </Passage>
                <div className="cart-foot">
                  <i aria-hidden="true" />
                  <Passage href={href}>{label}</Passage>
                </div>
              </div>
              <div className="cart-notes">
                <OriginLink project={p.id} />
                <Margin>{entry.note}</Margin>
              </div>
            </article>
          );
        })}
      </section>
      <section className="patches">
        <h2>开源贡献</h2>
        <div className="meta">agent-trace-workbench</div>
        {contributions.map(([id, name, note]) => (
          <Passage key={id} href={"https://github.com/Riordon666/agent-trace-workbench/pull/" + id}>
            <span className="pr-id">#{id}　已合并</span>
            <span>
              <strong>{name}</strong>
              <small>{note}</small>
            </span>
          </Passage>
        ))}
      </section>
      <article id="echoes" tabIndex={-1} className="prototype">
        <LabelArt id="echoes" />
        <div>
          <div className="meta">实验架　/　{experiment.status}</div>
          <h2>
            <a className="anchor" href="#echoes">
              {experiment.title}
            </a>
          </h2>
          <p>{experiment.description}</p>
          <div className="actions">
            <Passage className="action work-open" href="/projects/echoes/">
              打开原型手记 →
            </Passage>
            <Passage href={proto.primary[1]}>{proto.primary[0]}</Passage>
            <OriginLink project="echoes" />
          </div>
          <Margin>{proto.note}</Margin>
        </div>
      </article>
      <NextScene kind="note" />
    </SectionShell>
  );
}
