import SectionShell from "../_components/SectionShell";
import { PROJECTS } from "../_lib/projects";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "PROJECTS",
  description: "浏览 nineu 的项目作品、演示与源码。",
  socialDescription: "从概念、代码到可以被体验的作品。",
  path: "/projects/",
});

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
            <p className="content-label">SELECTED WORK / 01—03</p>
            <h2>公开作品</h2>
          </div>
          <a className="text-link" href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">
            查看 GitHub ↗
          </a>
        </div>

        <div className="project-grid">
          {PROJECTS.map((project) => (
            <article key={project.number} className="project-card">
              <div className={`project-visual visual-${project.visualTone}`} aria-hidden="true">
                <span className="visual-grid" />
                <span className="visual-orb" />
                <span className="visual-code">{project.number}</span>
              </div>
              <div className="project-body">
                <p className="project-meta">
                  <span>N-{project.number} / {project.type}</span>
                  <span>{project.status}</span>
                </p>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <ul className="project-tags" aria-label={`${project.title} 技术标签`}>
                  {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
                <ul className="project-facts" aria-label={`${project.title} 关键事实`}>
                  {project.facts.map((fact) => <li key={fact}>{fact}</li>)}
                </ul>
                <div className="project-actions">
                  {project.links.map((link) => (
                    <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
