import { BUILD_DATE_DOT } from "../_lib/build-info";

export type WorldId = "soup" | "horizon" | "fog" | "chess";

export type WorldLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type WorldRecord = {
  id: WorldId;
  code: string;
  archiveCode: string;
  name: string;
  english: string;
  channel: string;
  summary: string;
  detail: string;
  metric: string;
  date: string;
  accent: string;
  accentRgb: string;
  glyph: string;
  motif: WorldId;
  consoleImage: string;
  archiveImage: string;
  imagePosition: string;
  archiveTitle: string;
  coordinate: string;
  status: string;
  records: string[];
  projects: string[];
  notes: string[];
  links: WorldLink[];
  terminal: string[];
};

export const WORLDS: readonly WorldRecord[] = [
  {
    id: "soup",
    code: "W-01",
    archiveCode: "WORLD_01",
    name: "宇宙汤",
    english: "COSMIC BROTH",
    channel: "NOTES / IDEA LOG",
    summary: "把散落的灵感熬成可以执行的计划。",
    detail:
      "这里保存技术笔记、设计推演与仍在生长的念头。每一条记录都从“如果……”开始，最后落到可以动手验证的下一步。",
    metric: "IDEA DENSITY 92%",
    date: BUILD_DATE_DOT,
    accent: "#38d8ff",
    accentRgb: "56, 216, 255",
    glyph: "✦",
    motif: "soup",
    consoleImage: "/archive-soup-v2.webp",
    archiveImage: "/archive-soup-v2.webp",
    imagePosition: "35% 50%",
    archiveTitle: "从想法到现实：个人创作系统",
    coordinate: "N1124 / 11.240",
    status: "IDEA ENGINE ONLINE",
    // A2 mapping rule: every list item is either content that exists on the
    // site right now, or canon the visitor can see stated elsewhere — never a
    // plausible-sounding article that does not exist.
    records: ["想法采样 / IDEA.SAMPLE", "推演轨迹 / REASON.TRACE", "现实化协议 / SHIP.PROTOCOL"],
    projects: ["建站笔记管线 · 首篇已发布", "字体子集化管线 · 819KB→38KB", "想法蒸馏协议 · DISTILL"],
    notes: ["这艘船是怎么造出来的 · 已发布", "IDEA 频道 · 已开放", "LOG 频道 · 已开放"],
    links: [
      { label: "NOTES", href: "/notes/" },
      { label: "READ 01", href: "/notes/how-this-ship-was-built/" },
      { label: "GITHUB", href: "https://github.com/Nineu1124", external: true },
    ],
    terminal: [
      "> heat /archive/cosmic-broth",
      "[ok] raw idea fragments collected",
      "[ok] useful signal separated from noise",
      "$ distill --until-actionable",
    ],
  },
  {
    id: "horizon",
    code: "W-02",
    archiveCode: "WORLD_02",
    name: "地平世界",
    english: "HORIZON WORLD",
    channel: "ABOUT / TRAJECTORY",
    summary: "记录我从哪里来，也校准下一段航向。",
    detail:
      "个人介绍、履历与技术栈组成一张动态航图。比起罗列标签，我更在意如何学习、如何取舍，以及怎样把复杂问题拆成清晰行动。",
    metric: "TRAJECTORY 08.4 AU",
    date: BUILD_DATE_DOT,
    accent: "#67e7c5",
    accentRgb: "103, 231, 197",
    glyph: "◉",
    motif: "horizon",
    consoleImage: "/archive-horizon-v2.webp",
    archiveImage: "/archive-horizon-v2.webp",
    imagePosition: "29% 50%",
    archiveTitle: "我的轨迹与技术坐标",
    coordinate: "N1124 / 26.072",
    status: "TRAJECTORY CALIBRATED",
    records: ["个人坐标 / PROFILE.NODE", "能力图谱 / STACK.MAP", "当前信号 / NOW.SIGNAL"],
    // "个人宇宙导航站" used to sit here AND in fog — the same project counted
    // twice across worlds. The site's one canonical home is fog (the projects
    // world); horizon keeps only trajectory-native entries.
    projects: ["履历解密进程 · DECLASSIFYING", "持续学习工作流", "跨学科实验记录"],
    // Mirrors the three working principles actually published on /about/.
    notes: ["先验证最冒险的假设 · VERIFY", "仪表必须诚实 · HONEST", "减法优先 · SUBTRACT"],
    links: [
      { label: "ABOUT", href: "/about/" },
      { label: "SOURCE", href: "https://github.com/Nineu1124", external: true },
    ],
    terminal: [
      "> map /world/horizon",
      "[sync] experience coordinates",
      "[sync] skill vectors",
      "$ navigate --toward-meaningful-work",
    ],
  },
  {
    id: "fog",
    code: "W-03",
    archiveCode: "WORLD_03",
    name: "迷雾中古",
    english: "FOGBOUND LAB",
    channel: "PROJECTS / EXPERIMENTS",
    summary: "在不确定里做原型，让答案自己浮现。",
    detail:
      "项目、实验与未完成作品的档案室。保留问题、过程、失败和迭代，因为真正有价值的结果，往往来自穿过迷雾之后留下的方法。",
    metric: "PROTOTYPE SYNC 76%",
    date: BUILD_DATE_DOT,
    accent: "#f0c85a",
    accentRgb: "240, 200, 90",
    glyph: "⌬",
    motif: "fog",
    consoleImage: "/archive-fog-v2.webp",
    archiveImage: "/archive-fog-v2.webp",
    imagePosition: "33% 50%",
    archiveTitle: "实验档案：把未知做成原型",
    coordinate: "N1124 / 42.908",
    status: "PROTOTYPE CHANNEL OPEN",
    records: ["设计判断 / DECISION.LOG", "版本轨迹 / RELEASE.TRACE", "验证记录 / PROOF.TABLE"],
    // Mirrors the three docks actually shown on /projects/: one shipped, two
    // honestly empty. This is the site project's ONE canonical home.
    projects: ["NINEU PERSONAL RAY · SHIPPED", "DOCK 02 · IN ORBIT", "DOCK 03 · DRAFTING"],
    // "先验证最冒险的假设" moved to horizon (it is an /about/ principle);
    // fog keeps build lessons — the first one is straight out of NOTES 01.
    notes: ["帧预算优先于字节预算", "把视觉语言写进组件", "每次发布后问三个问题"],
    links: [
      { label: "PROJECTS", href: "/projects/" },
      { label: "SOURCE", href: "https://github.com/Nineu1124", external: true },
    ],
    terminal: [
      "> enter /world/fogbound-lab",
      "[run] uncertainty -> prototype",
      "[run] prototype -> evidence",
      "$ ship when the signal is clear",
    ],
  },
  {
    id: "chess",
    code: "W-04",
    archiveCode: "WORLD_04",
    name: "棋盘室",
    english: "CHESS CHAMBER",
    channel: "CONTACT / NETWORK",
    summary: "连接彼此的能力，让一次对话成为新项目。",
    detail:
      "邮箱、社交账号与协作入口在这里汇合。欢迎带着问题、想法或一个尚未命名的计划来找我，我们可以一起判断下一步。",
    metric: "LINK STATUS ONLINE",
    date: BUILD_DATE_DOT,
    accent: "#ff5fa8",
    accentRgb: "255, 95, 168",
    glyph: "◇",
    motif: "chess",
    consoleImage: "/archive-chess-v2.webp",
    archiveImage: "/archive-chess-v2.webp",
    imagePosition: "31% 50%",
    archiveTitle: "协作信号：建立一条真实连接",
    coordinate: "N1124 / 88.024",
    status: "LINK NETWORK ONLINE",
    records: ["开放频道 / OPEN.CHANNEL", "协作偏好 / WORK.MODE", "响应状态 / REPLY.STATUS"],
    projects: ["创意技术协作", "个人产品探索", "视觉与工程共创"],
    notes: ["带着上下文开始沟通", "让合作目标可以被验证", "从一次对话建立信任"],
    links: [
      { label: "CONTACT", href: "/contact/" },
      { label: "GITHUB", href: "https://github.com/Nineu1124", external: true },
    ],
    terminal: [
      "> open /signal/chess-chamber",
      "[listen] thoughtful collaborations",
      "[listen] strange but useful ideas welcomed",
      "$ channel ready // say hello",
    ],
  },
] as const;

export function getWorld(id: WorldId) {
  return WORLDS.find((world) => world.id === id) ?? WORLDS[0];
}
