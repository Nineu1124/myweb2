import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BUILD_DATE_DOT } from "../_lib/build-info";
import RouteReady from "./RouteReady";
import ShipLogMark from "./ShipLogMark";
import SignalNotice from "./SignalNotice";

type SectionTone = "about" | "projects" | "notes" | "contact";

type SectionShellProps = {
  index: string;
  title: string;
  kicker: string;
  description: string;
  tone: SectionTone;
  children: ReactNode;
  /** Sub-pages (an article under /notes/, say) point back at their own section
   *  rather than all the way out to the orbital index. */
  backHref?: string;
  backLabel?: string;
};

type SectionConfig = {
  href: string;
  title: string;
  index: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  channel: string;
  coordinate: string;
  state: string;
  contentLabel: string;
  contentTitle: string;
  noticeTitle: string;
  noticeMessage: string;
  noticeCode: string;
  landing: string[];
};

const SECTIONS: Record<SectionTone, SectionConfig> = {
  about: {
    href: "/about/",
    title: "ABOUT",
    index: "N-01",
    image: "/nineu-archive-operator.webp",
    imageAlt: "站在轨道观测站中的像素风探索者插画",
    imagePosition: "38% center",
    channel: "IDENTITY / ORIGIN",
    coordinate: "112.4 / PERSONA",
    state: "PROFILE LINKED",
    contentLabel: "PERSONAL SIGNAL",
    contentTitle: "身份、轨迹与构建工具",
    noticeTitle: "IDENTITY TRACE FOUND",
    noticeMessage: "身份信标校验通过。本节点记录舰长的轨迹、能力图谱与当前航向。",
    noticeCode: "SYS-N01",
    landing: [
      "> land /world/horizon --pad N-01",
      "[ok] 大气层进入完成 // 视野清晰",
      "$ open profile.node",
    ],
  },
  projects: {
    href: "/projects/",
    title: "PROJECTS",
    index: "N-02",
    image: "/archive-fog-v2.webp",
    imageAlt: "雾中环形工程设施的像素风插画",
    imagePosition: "43% center",
    channel: "PROTOTYPE / OUTPUT",
    coordinate: "204.8 / BUILDLAB",
    state: "SHIP BAY READY",
    contentLabel: "SELECTED OUTPUT",
    contentTitle: "从想法到可以体验的作品",
    noticeTitle: "BUILD QUEUE ONLINE",
    noticeMessage: "原型舱已连接。首个入坞作品：本站 nineuu.xyz，源码公开可查。",
    noticeCode: "SYS-N02",
    landing: [
      "> land /world/fog --pad N-02",
      "[ok] 穿越迷雾 // 原型舱在望",
      "$ open build.bay",
    ],
  },
  notes: {
    href: "/notes/",
    title: "NOTES",
    index: "N-03",
    image: "/archive-soup-v2.webp",
    imageAlt: "蓝色知识引擎与轨道装置的像素风插画",
    imagePosition: "42% center",
    channel: "ARCHIVE / MEMORY",
    coordinate: "088.6 / SIGNAL",
    state: "RECORDING ACTIVE",
    contentLabel: "SIGNAL ARCHIVE",
    contentTitle: "保存过程，也保存未完成的念头",
    noticeTitle: "NEW FRAGMENT DETECTED",
    noticeMessage: "记忆缓存在线。首篇航行记录正在撰写，草稿频道保持开放。",
    noticeCode: "SYS-N03",
    landing: [
      "> land /world/soup --pad N-03",
      "[ok] 灵感浓度检测 // 92%",
      "$ open idea.archive",
    ],
  },
  contact: {
    href: "/contact/",
    title: "CONTACT",
    index: "N-04",
    image: "/archive-chess-v2.webp",
    imageAlt: "两位探索者在紫色星际装置前建立连接的像素风插画",
    imagePosition: "38% center",
    channel: "UPLINK / RENDEZVOUS",
    coordinate: "024.7 / NETWORK",
    state: "CHANNEL OPEN",
    contentLabel: "OPEN CHANNEL",
    contentTitle: "让一次对话成为下一段航程",
    noticeTitle: "INCOMING CHANNEL",
    noticeMessage: "公共通信链路在线。GitHub 信道全时开放，欢迎建立连接。",
    noticeCode: "SYS-N04",
    landing: [
      "> land /world/chess --pad N-04",
      "[ok] 对接完成 // 信道开放",
      "$ open uplink.channel",
    ],
  },
};

const NAV_ITEMS = (Object.keys(SECTIONS) as SectionTone[]).map((tone) => ({
  tone,
  ...SECTIONS[tone],
}));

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
  const activeIndex = NAV_ITEMS.findIndex((item) => item.tone === tone);
  const previous = NAV_ITEMS[(activeIndex - 1 + NAV_ITEMS.length) % NAV_ITEMS.length];
  const next = NAV_ITEMS[(activeIndex + 1) % NAV_ITEMS.length];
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
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.tone === tone ? "page" : undefined}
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
            src={config.image}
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
            <span>RAW SIGNAL</span>
            <strong>98.7%</strong>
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
              <dt>COORDINATE</dt>
              <dd>{config.coordinate}</dd>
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
