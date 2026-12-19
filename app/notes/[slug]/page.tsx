import { notFound } from "next/navigation";
import { Margin } from "../../_components/Print";
import { Passage } from "../../_components/Projection";
import { NextScene, OriginLink } from "../../_components/NextScene";
import SectionShell from "../../_components/SectionShell";
import StructuredData from "../../_components/StructuredData";
import { createPageMetadata } from "../../_lib/site-metadata";
import { PROJECTS } from "../../_lib/projects";
import { issueDate, notebook } from "../../_lib/notebook";
import { noteHref, noteSlugs } from "../../_lib/note-routes";
import { stories } from "../stories";
import { Illustration } from "../_ink/Illustration";
import styles from "./reading.module.css";

type Props = { params: Promise<{ slug: string }> };
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://nineuu.xyz").origin;

export const dynamicParams = false;
export function generateStaticParams() {
  return notebook.map(({ id }) => ({ slug: noteSlugs[id] }));
}

async function entry({ params }: Props) {
  const { slug } = await params;
  return notebook.find(({ id }) => noteSlugs[id] === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const note = await entry(props);
  return createPageMetadata({
    title: note.title,
    description: stories[note.id].lead,
    socialDescription: note.teaser,
    path: noteHref(note.id),
    kind: "article",
    publishedTime: note.date,
    modifiedTime: issueDate,
  });
}

export default async function Note(props: Props) {
  const current = await entry(props);
  const { id, title, date, topic, project } = current;
  const { lead, chapters, annotation } = stories[id];
  const index = notebook.indexOf(current);
  const next = notebook[(index + 1) % notebook.length];
  const work = PROJECTS.find(({ id }) => id === project)!;
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description: lead,
          author: { "@type": "Person", name: "nineu", url: origin + "/" },
          datePublished: date,
          dateModified: issueDate,
          image: origin + "/og.png",
          mainEntityOfPage: origin + noteHref(id),
          inLanguage: "zh-CN",
        }}
      />
      <SectionShell tone="notes" title={title} front={false}>
        <article className={styles.reading}>
          <header className={styles.title}>
            <div className={styles.folio}>
              <span>
                {String(index + 1).padStart(2, "0")}　/　{topic}
              </span>
              <time dateTime={date}>{date.replaceAll("-", ".")}</time>
            </div>
            <h1>{title}</h1>
            <p>{lead}</p>
          </header>
          <div className={styles.drawing}>
            <Illustration key={id} id={id} />
          </div>
          <div className={styles.essay}>
            <Margin>{annotation}</Margin>
            <nav className={styles.contents} aria-label="文章目录">
              {chapters.map(({ label, anchor }, i) => (
                <a key={anchor} href={"#" + anchor}>
                  <span>0{i + 1}</span>
                  {label}
                </a>
              ))}
            </nav>
            {chapters.map(({ anchor, title, lines }, i) => (
              <section id={anchor} key={anchor} tabIndex={-1}>
                <h2>
                  <span>0{i + 1}</span>
                  {title}
                </h2>
                {lines.map((line, j) => (
                  <p key={j}>{line}</p>
                ))}
              </section>
            ))}
            {id === "pixel" && <NextScene kind="cut" />}
            <div className={styles.related}>
              <OriginLink />
              <Passage href={"/projects/" + project + "/"}>看作品 · {work.title} →</Passage>
            </div>
          </div>
        </article>
        <nav className={styles.browse} aria-label="翻阅笔记">
          <Passage href={"/notes/#note-" + id}>← 返回笔记</Passage>
          <Passage href={noteHref(next.id)}>
            <span>下一篇</span>
            {next.title} →
          </Passage>
        </nav>
      </SectionShell>
    </>
  );
}
