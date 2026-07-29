import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BUILD_DATE_DOT } from "../_lib/build-info";
import {
  SECTION_NAV,
  SECTIONS,
  type SectionId,
} from "../_lib/site-content";
import RouteReady from "./RouteReady";
import ShipLogMark from "./ShipLogMark";
import SignalNotice from "./SignalNotice";

type SectionShellProps = {
  index: string;
  title: string;
  kicker: string;
  description: string;
  tone: SectionId;
  children: ReactNode;
  /** Sub-pages (an article under /notes/, say) point back at their own section
   *  rather than all the way out to the orbital index. */
  backHref?: string;
  backLabel?: string;
};

export default function SectionShell({
  index,
  title,
  kicker,
  description,
  tone,
  children,
  backHref = "/",
  backLabel = "ORBITAL INDEX",
}: SectionShellProps) {
  const config = SECTIONS[tone];
  const activeIndex = SECTION_NAV.findIndex((item) => item.id === tone);
  const previous = SECTION_NAV[(activeIndex - 1 + SECTION_NAV.length) % SECTION_NAV.length];
  const next = SECTION_NAV[(activeIndex + 1) % SECTION_NAV.length];
  const sectionStyle = {
    "--section-image-position": config.imagePosition,
  } as CSSProperties;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`section-page section-${tone}`}
      style={sectionStyle}
      data-section={tone}
    >
      <RouteReady />
      <ShipLogMark port={tone} />
      <a className="skip-link" href="#section-content">
        跳到正文
      </a>

      <div className="section-stars" aria-hidden="true" />
      <div className="section-scanlines" aria-hidden="true" />

      <header className="section-topbar">
        <Link className="mini-brand" href="/" aria-label="返回 nineu 主页">
          <span className="mini-brand-mark" aria-hidden="true">N</span>
          <span>nineu</span>
          <small>PERSONAL DEEP ARCHIVE</small>
        </Link>
        <nav aria-label="栏目导航">
          {SECTION_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.id === tone ? "page" : undefined}
            >
              <small>{item.index}</small>
              <span>{item.title}</span>
            </Link>
          ))}
        </nav>
      </header>

      <section className="section-hero" aria-labelledby="section-title">
        <figure className="section-hero-media">
          {/* Static assets keep this layout independent from an image-optimization service. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={config.heroImage}
            alt={config.imageAlt}
            width="1920"
            height="1080"
            fetchPriority="high"
            decoding="async"
          />
          <span className="section-media-shade" aria-hidden="true" />
          <span className="section-media-grid" aria-hidden="true" />
          <span className="section-media-scan" aria-hidden="true" />
          <figcaption>
            <span>{index} / FIELD CAPTURE</span>
            <span>FRAME 1124-A</span>
          </figcaption>
          <div className="section-frame-data" aria-hidden="true">
            <span>ASSET MODE</span>
            <strong>LOCAL / STATIC</strong>
            <i />
          </div>
        </figure>

        <div className="section-hero-copy">
          <Link className="back-link" href={backHref}>
            <span aria-hidden="true">←</span> {backLabel}
          </Link>

          <div className="section-channel">
            <span><i aria-hidden="true" /> {config.state}</span>
            <span>{config.channel}</span>
          </div>

          <div className="section-landing terminal-type" aria-hidden="true">
            {config.landing.map((line, lineIndex) => (
              <span key={line} style={{ "--line-index": lineIndex } as CSSProperties}>
                {line}
              </span>
            ))}
          </div>

          <div className="section-title-block">
            <p className="section-index">{index} / CONTENT NODE</p>
            <p className="section-kicker">{kicker}</p>
            {/* The hero size is tuned for one short English word (PROJECTS is the
                longest at 8). A CJK article title at that size wraps to three
                lines with a single character stranded on the last one. */}
            <h1 id="section-title" className={title.length > 8 ? "is-long-title" : undefined}>
              {title}
            </h1>
            <p className="section-description">{description}</p>
          </div>

          <dl className="section-readout">
            <div>
              <dt>NODE PATH</dt>
              <dd>{config.nodePath}</dd>
            </div>
            <div>
              <dt>STATUS</dt>
              <dd>{config.state}</dd>
            </div>
            <div>
              <dt>ACCESS</dt>
              <dd>PUBLIC / READ</dd>
            </div>
            <div>
              <dt>SYNC</dt>
              <dd>{BUILD_DATE_DOT}</dd>
            </div>
          </dl>

          <a className="section-scroll-cue" href="#section-content">
            <span>继续向下读取</span>
            <i aria-hidden="true">↓</i>
          </a>
        </div>
      </section>

      <section id="section-content" className="section-content" tabIndex={-1}>
        <header className="section-content-head">
          <div>
            <p>{config.contentLabel} / 01</p>
            <h2>{config.contentTitle}</h2>
          </div>
          <div className="section-content-status" aria-label="内容节点状态">
            <span><i /> NODE ONLINE</span>
            <small>SCROLL DEPTH / ACTIVE</small>
          </div>
        </header>

        {children}

        <nav className="section-next-navigation" aria-label="相邻栏目">
          <Link href={previous.href}>
            <small>PREVIOUS NODE / {previous.index}</small>
            <strong>← {previous.title}</strong>
          </Link>
          <Link href={next.href}>
            <small>NEXT NODE / {next.index}</small>
            <strong>{next.title} →</strong>
          </Link>
        </nav>
      </section>

      <footer className="section-footer">
        <span>NINEU / PERSONAL SPACE / {index}</span>
        <div>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">
            ICP 备案 ↗
          </a>
          <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">
            GITHUB ↗
          </a>
        </div>
      </footer>

      <SignalNotice
        storageKey={`nineu-section-notice-${tone}`}
        title={config.noticeTitle}
        message={config.noticeMessage}
        code={config.noticeCode}
      />
    </main>
  );
}
