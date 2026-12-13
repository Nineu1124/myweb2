import type { ReactNode } from "react";
import { SECTIONS, MENU_ORDER, type SectionId } from "../_lib/site-content";
import { ProofSwitch, Passage } from "./Projection";
import { CatCall, Tape } from "./Studio";
import { Filing, github } from "./Print";
import { PixelSky, Planet } from "./PixelSky";

export function ReelHeader({
  active,
  article,
  showSwitch = true,
}: {
  active?: SectionId | "archive";
  article?: boolean;
  showSwitch?: boolean;
}) {
  return (
    <header className="reel-head" id="top" tabIndex={-1}>
      <Passage href="/" className="backlink">
        <i className="cat-logo" aria-hidden="true" />
        <span>回首页</span>
      </Passage>
      {active && (
        <nav className="section-nav" aria-label="栏目">
          {MENU_ORDER.map((key) => (
            <Passage
              key={key}
              href={SECTIONS[key].href}
              aria-current={key === active ? (article ? "location" : "page") : undefined}
              aria-label={article && key === "notes" ? "返回笔记列表" : undefined}
            >
              {SECTIONS[key].label}
            </Passage>
          ))}
        </nav>
      )}
      <div className="reel-tools">
        <CatCall />
        <Tape compact />
        {showSwitch && <ProofSwitch />}
      </div>
    </header>
  );
}

export function ReelFoot({
  active,
  article,
}: {
  active: SectionId | "archive";
  article?: boolean;
}) {
  return (
    <footer className="reel-foot">
      {active !== "archive" && !article && (
        <Passage className="splice-link" href="/archive/">
          <i className="clapper" aria-hidden="true" />
          拼胶片
        </Passage>
      )}
      {active !== "contact" && active !== "about" && <Passage href={github}>GitHub</Passage>}
      <Filing />
      <a className="to-top" href="#top">
        回到顶部
        <i aria-hidden="true" />
      </a>
    </footer>
  );
}

type Props = {
  front?: ReactNode;
  tone: SectionId;
  children: ReactNode;
  title?: string;
  description?: string;
};
export default function SectionShell({ front, tone, title, description, children }: Props) {
  const info = SECTIONS[tone];
  const article = !!title;
  return (
    <div className="inside">
      <ReelHeader active={tone} article={article} />
      <main id="main" tabIndex={-1}>
        {front ?? (
          <header className="title-strip">
            <PixelSky strip />
            <div className="title-print">
              <div className="slate">
                <Planet index={MENU_ORDER.indexOf(tone)} />
                {info.index}　/　{article ? "BUILD LOG" : info.title}
              </div>
              <h1>{title ?? info.label}</h1>
              {description && <p>{description}</p>}
            </div>
          </header>
        )}
        <div className={article ? "reel-body article" : "reel-body"}>{children}</div>
      </main>
      <ReelFoot active={tone} article={article} />
    </div>
  );
}
