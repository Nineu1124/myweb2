import type { Metadata } from "next";
import SectionShell from "../_components/SectionShell";

export const metadata: Metadata = {
  title: "PROJECTS",
  description: "浏览 nineu 的项目作品、演示与源码。",
};

const PROJECTS = [
  { number: "01", title: "PROJECT ALPHA", tone: "alpha", description: "在这里放项目简介、核心价值和你的职责。" },
  { number: "02", title: "PROJECT BETA", tone: "beta", description: "在这里放项目截图、在线演示地址和技术说明。" },
  { number: "03", title: "PROJECT GAMMA", tone: "gamma", description: "在这里放开源仓库、成果数据或复盘文章。" },
] as const;

export default function ProjectsPage() {
  return (
    <SectionShell
      index="N-02"
      title="PROJECTS"
      kicker="REALITY PROTOTYPES"
      description="从概念、代码到可以被体验的作品。项目素材暂以原创占位视觉呈现。"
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
          {PROJECTS.map((project) => (
            <article key={project.number} className="project-card">
              <div className={"project-visual visual-" + project.tone} aria-hidden="true">
                <span className="visual-grid" />
                <span className="visual-orb" />
                <span className="visual-code">{project.number}</span>
              </div>
              <div className="project-body">
                <p className="project-meta">
                  <span>N-{project.number}</span>
                  <span>PLACEHOLDER</span>
                </p>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <div className="project-actions">
                  <span>演示地址 / 待补充</span>
                  <span>源码 / 待补充</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
