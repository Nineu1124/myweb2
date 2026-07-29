/**
 * Canonical public navigation and section content.
 *
 * Home navigation, section shells and the local ship log all consume this
 * registry so a renamed, reordered or reworded section cannot quietly drift
 * across three independent data sets.
 */
export const SECTION_IDS = ["about", "projects", "notes", "contact"] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export type SectionRecord = {
  id: SectionId;
  href: `/${SectionId}/`;
  index: `N-0${1 | 2 | 3 | 4}`;
  title: "ABOUT" | "PROJECTS" | "NOTES" | "CONTACT";
  description: string;
  detail: string;
  image: string;
  heroImage: string;
  imageAlt: string;
  imagePosition: string;
  accent: string;
  x: number;
  y: number;
  size: number;
  side: "left" | "right";
  channel: string;
  nodePath: string;
  state: string;
  contentLabel: string;
  contentTitle: string;
  noticeTitle: string;
  noticeMessage: string;
  noticeCode: string;
  landing: readonly string[];
};

export const SECTIONS: Record<SectionId, SectionRecord> = {
  about: {
    id: "about",
    href: "/about/",
    index: "N-01",
    title: "ABOUT",
    description: "个人介绍、公开轨迹与工作方式",
    detail: "从真实作品、能力边界到现在正在探索的方向。",
    image: "/planet-about-pixel.webp",
    heroImage: "/nineu-archive-operator.webp",
    imageAlt: "站在轨道观测站中的像素风探索者插画",
    imagePosition: "38% center",
    accent: "#73ecff",
    x: 15.8,
    y: 52.2,
    size: 108,
    side: "right",
    channel: "IDENTITY / ORIGIN",
    nodePath: "/ABOUT",
    state: "PROFILE LINKED",
    contentLabel: "PERSONAL SIGNAL",
    contentTitle: "身份、轨迹与构建工具",
    noticeTitle: "IDENTITY TRACE FOUND",
    noticeMessage: "身份信标校验通过。本节点记录公开作品、能力图谱与当前航向。",
    noticeCode: "SYS-N01",
    landing: [
      "> land /world/horizon --pad N-01",
      "[ok] 公开轨迹已连接 // 来源可查",
      "$ open profile.node",
    ],
  },
  projects: {
    id: "projects",
    href: "/projects/",
    index: "N-02",
    title: "PROJECTS",
    description: "真实项目、实现细节与公开源码",
    detail: "把模糊的想法推进成可运行、可验证的作品。",
    image: "/planet-projects-pixel.webp",
    heroImage: "/archive-fog-v2.webp",
    imageAlt: "雾中环形工程设施的像素风插画",
    imagePosition: "43% center",
    accent: "#9f86ff",
    x: 86.1,
    y: 21.8,
    size: 132,
    side: "left",
    channel: "PROTOTYPE / OUTPUT",
    nodePath: "/PROJECTS",
    state: "SHIP BAY READY",
    contentLabel: "SELECTED OUTPUT",
    contentTitle: "从想法到可以体验的作品",
    noticeTitle: "BUILD QUEUE ONLINE",
    noticeMessage: "原型舱已连接。这里展示三项公开、可检查的真实作品。",
    noticeCode: "SYS-N02",
    landing: [
      "> land /world/fog --pad N-02",
      "[ok] 公开作品索引 // 3 个信号",
      "$ open build.bay",
    ],
  },
  notes: {
    id: "notes",
    href: "/notes/",
    index: "N-03",
    title: "NOTES",
    description: "技术笔记、设计决策与复盘",
    detail: "记录实践过程，也保存那些还没完成的念头。",
    image: "/planet-notes-pixel.webp",
    heroImage: "/archive-soup-v2.webp",
    imageAlt: "蓝色知识引擎与轨道装置的像素风插画",
    imagePosition: "42% center",
    accent: "#ffc766",
    x: 78.7,
    y: 48.3,
    size: 154,
    side: "left",
    channel: "ARCHIVE / MEMORY",
    nodePath: "/NOTES",
    state: "RECORDING ACTIVE",
    contentLabel: "SIGNAL ARCHIVE",
    contentTitle: "保存过程，也保存未完成的念头",
    noticeTitle: "PUBLISHED SIGNAL FOUND",
    noticeMessage: "记忆缓存在线。首篇构建记录已发布，后续频道保持开放。",
    noticeCode: "SYS-N03",
    landing: [
      "> land /world/soup --pad N-03",
      "[ok] 已发布记录 // 1 篇",
      "$ open idea.archive",
    ],
  },
  contact: {
    id: "contact",
    href: "/contact/",
    index: "N-04",
    title: "CONTACT",
    description: "公开联络入口与协作方式",
    detail: "如果你也在把想法变成现实，欢迎带着上下文建立连接。",
    image: "/planet-contact-pixel.webp",
    heroImage: "/archive-chess-v2.webp",
    imageAlt: "两位探索者在紫色星际装置前建立连接的像素风插画",
    imagePosition: "38% center",
    accent: "#63efcf",
    x: 48,
    y: 57,
    size: 82,
    side: "right",
    channel: "UPLINK / RENDEZVOUS",
    nodePath: "/CONTACT",
    state: "PUBLIC CHANNEL OPEN",
    contentLabel: "OPEN CHANNEL",
    contentTitle: "让一次对话成为下一段航程",
    noticeTitle: "INCOMING CHANNEL",
    noticeMessage: "公共通信链路在线。GitHub 与项目议题信道均可直接访问。",
    noticeCode: "SYS-N04",
    landing: [
      "> land /world/chess --pad N-04",
      "[ok] 公开联络入口 // 已连接",
      "$ open uplink.channel",
    ],
  },
};

export const SECTION_NAV = SECTION_IDS.map((id) => SECTIONS[id]);
