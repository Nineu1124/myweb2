import { createPageMetadata } from "../_lib/site-metadata";
import { Passage } from "../_components/Projection";
import SectionShell from "../_components/SectionShell";
import { Emblem } from "../_components/Emblem";
import { Margin } from "../_components/Print";
import { OriginLink } from "../_components/NextScene";
import { notebook } from "../_lib/notebook";
import { noteHref } from "../_lib/note-routes";
import { Desk, Cover } from "./_ink/Covers";
import styles from "./shelf.module.css";

export const metadata = createPageMetadata({
  title: "笔记",
  description: "nineu 的开发手记。翻翻首页的旧稿，摸摸电线杆上的猫，去白帆湾搬一趟货。",
  socialDescription: "写下那些在提交记录里没写完的事。每篇都有一幅可以动手玩的像素画。",
  path: "/notes/",
});

export default function Notes() {
  return (
    <SectionShell
      tone="notes"
      front={
        <header className={styles.desk}>
          <Desk />
          <div className={styles.heading}>
            <div className={styles.label}>N–03　/　NOTES</div>
            <div className={styles.name}>
              <h1>笔记</h1>
              <Emblem kind="book" />
            </div>
            <p>提交记录里没写的事。</p>
          </div>
        </header>
      }
    >
      <div className={styles.return}>
        <OriginLink />
      </div>
      <div className={styles.aside}>
        <Margin>小心剧透。要是想自己解开小码头那道题，先把我这层批注关掉。</Margin>
      </div>
      <div className={styles.shelf}>
        {notebook.map(({ id, topic, title, teaser, date }, i) => (
          <article key={id}>
            <Passage
              id={"note-" + id}
              className={styles.print}
              href={noteHref(id)}
              aria-labelledby={"title-" + id}
              aria-describedby={"hook-" + id}
            >
              <div className={styles.art}>
                <Cover id={id} />
                <span className={styles.number} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className={styles.dateline}>
                <span>{topic}</span>
                <time dateTime={date}>{date.replaceAll("-", ".")}</time>
              </div>
              <h2 id={"title-" + id}>{title}</h2>
              <p id={"hook-" + id}>{teaser}</p>
            </Passage>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}
