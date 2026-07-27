import SectionShell from "../_components/SectionShell";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "PROJECTS",
  description: "浏览 nineu 的项目作品、演示与源码。",
  socialDescription: "从概念、代码到可以被体验的作品。",
  path: "/projects/",
});

// The first dock holds this site itself — a real, inspectable project. The
// other two docks are honestly empty rather than dressed as fake projects.
const UPCOMING = [
  { number: "02", tone: "beta", status: "IN ORBIT", note: "下一个作品正在轨道上组装。" },
  { number: "03", tone: "gamma", status: "DRAFTING", note: "一个还没定名的念头，正在推演。" },
] as const;

export default function ProjectsPage() {
  return (
    <SectionShell
      index="N-02"
      title="PROJECTS"
      kicker="REALITY PROTOTYPES"
      description="从概念、代码到可以被体验的作品。"
      tone="projects"
    >
      <div className="content-stack">
        <div className="content-heading-row page-intro-row">
          <div>
            <p className="content-label">SELECTED WORK / 00—03</p>
            <h2>项目作品</h2>
          </div>
          <a className="text-link" href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">
            查看 GitHub ↗
          </a>
        </div>

        <div className="project-grid">
          <article className="project-card">
            <div className="project-visual visual-alpha" aria-hidden="true">
              <span className="visual-grid" />
              <span className="visual-orb" />
              <span className="visual-code">01</span>
            </div>
            <div className="project-body">
              <p className="project-meta">
                <span>N-01</span>
                <span>SHIPPED</span>
              </p>
              <h2>NINEU PERSONAL RAY</h2>
              <p>
                你正在乘坐的这艘船。纯静态导出的个人站：真实天文驱动的星图、
                轨道进近转场、本地航行日志与一整套像素驾驶舱——全部开源。
              </p>
              <div className="project-actions">
                <a href="https://nineuu.xyz" target="_blank" rel="noreferrer">
                  在线演示 ↗
                </a>
                <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">
                  源码 ↗
                </a>
              </div>
            </div>
          </article>

          {UPCOMING.map((slot) => (
            <article key={slot.number} className="project-card">
              <div className={"project-visual visual-" + slot.tone} aria-hidden="true">
                <span className="visual-grid" />
                <span className="visual-orb" />
                <span className="visual-code">{slot.number}</span>
              </div>
              <div className="project-body">
                <p className="project-meta">
                  <span>N-{slot.number}</span>
                  <span>{slot.status}</span>
                </p>
                <h2>DOCK {slot.number}</h2>
                <p>{slot.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
