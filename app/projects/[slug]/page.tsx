import { notFound } from "next/navigation";
import Image from "next/image";
import SectionShell from "../../_components/SectionShell";
import { OriginLink } from "../../_components/NextScene";
import { Passage } from "../../_components/Projection";
import { Margin } from "../../_components/Print";
import { StudyStrip } from "../../_components/StudyStrip";
import { CaseBench } from "../../_components/CaseBench";
import { PROJECTS, STUDY_IDS, featured, type StudyId, type ProjectId } from "../../_lib/projects";
import { cases } from "../../_lib/cases";
import { createPageMetadata } from "../../_lib/site-metadata";
import { notebook } from "../../_lib/notebook";
import { noteHref } from "../../_lib/note-routes";
import "../../styles/project.css";

type Props = { params: Promise<{ slug: string }> };
function hasStudy(id: ProjectId): id is StudyId {
  return STUDY_IDS.some((key) => key === id);
}
export const dynamicParams = false;
export function generateStaticParams() {
  return PROJECTS.map(({ id }) => ({ slug: id }));
}
async function work({ params }: Props) {
  const { slug } = await params;
  return PROJECTS.find((p) => p.id === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await work(props);
  return createPageMetadata({
    title: p.title,
    description: p.description,
    socialDescription: cases[p.id].intro,
    path: `/projects/${p.id}/`,
  });
}
export default async function ProjectPage(props: Props) {
  const p = await work(props);
  const index = PROJECTS.indexOf(p);
  const id = p.id;
  const entry = cases[p.id];
  const shot =
    id === "tsukiori"
      ? {
          src: "/tsukiori-session.png",
          width: 1600,
          height: 1000,
          caption: "Tsukiori　/　独立工作树中的会话与工具记录",
          alt: "左侧切换会话，中间展示工具调用，右侧是工作面板",
        }
      : id === "white-sail-bay"
        ? {
            src: "/white-sail-bay.jpg",
            width: 1180,
            height: 760,
            caption: "白帆湾　/　第 01 港实机画面",
            alt: "俯瞰港口，带有方向标记的彩色货箱和等待装货的船",
          }
        : null;
  const [label, href] = entry.primary;
  const notes = notebook.filter((note) => note.project === id);
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  return (
    <SectionShell
      tone="projects"
      front={
        <header className="study-top">
          <div className="study-trail">
            <Passage href={"/projects/#" + p.id}>← 作品集</Passage>
            <OriginLink project={p.id} />
            <span>
              {p.id === "echoes" ? "实验架" : "0" + (index + 1) + " / 0" + featured.length}　
              {p.type}　·　{p.status}
            </span>
          </div>
          <h1>{p.title}</h1>
          <p>{entry.intro}</p>
          <div className="actions">
            <Passage className="action" href={href}>
              {label}
            </Passage>
            {entry.sources.map(([text, url]) => (
              <Passage href={url} key={url}>
                {text}
              </Passage>
            ))}
          </div>
        </header>
      }
    >
      {hasStudy(id) ? (
        <StudyStrip index={STUDY_IDS.indexOf(id)} key={id} />
      ) : (
        <CaseBench id={id} key={id} />
      )}
      <section className="study-build">
        <div>
          <div className="meta">{p.tags.join(" · ")}</div>
          <h2>{entry.question}</h2>
          <p>{entry.approach}</p>
          <p>{entry.result}</p>
        </div>
        <Margin>{entry.note}</Margin>
      </section>
      {shot && (
        <figure className="session-shot">
          <figcaption>{shot.caption}</figcaption>
          <a href={shot.src} target="_blank" rel="noreferrer">
            <Image
              unoptimized
              width={shot.width}
              height={shot.height}
              src={shot.src}
              loading="lazy"
              alt={shot.alt + "（新窗口查看原图）"}
            />
          </a>
        </figure>
      )}
      {notes.length > 0 && (
        <aside className="study-journal">
          <span>相关笔记</span>
          {notes.map((note) => (
            <Passage href={noteHref(note.id)} key={note.id}>
              {note.title} →
            </Passage>
          ))}
        </aside>
      )}
      <nav className="study-nav" aria-label="浏览作品">
        <Passage href={"/projects/#" + p.id}>← 回到作品集</Passage>
        <Passage href={"/projects/" + next.id + "/"}>
          {next.id === "echoes" ? "实验架" : "下一件"}　{next.title} →
        </Passage>
      </nav>
    </SectionShell>
  );
}
