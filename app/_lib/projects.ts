// The first three photo rewards use fixed bit offsets in existing saves.
// Shelf order and room shortcuts are independent of those offsets.
export const STUDY_IDS = ["ninth-pixel", "echoes", "talking-bot"] as const;
export type StudyId = (typeof STUDY_IDS)[number];

export const PROJECTS = [
  {
    id: "tsukiori",
    title: "Tsukiori",
    short: "Tsukiori",
    type: "桌面软件",
    status: "Windows 候选版",
    tags: ["Electron", "TypeScript", "SQLite"],
    description: "让多个 AI 助手在各自的工作树里写代码。",
  },
  {
    id: "white-sail-bay",
    title: "白帆湾",
    short: "白帆湾",
    type: "网页解谜",
    status: "可试玩",
    tags: ["JavaScript", "WebGL"],
    description: "看旗装船，调配货重，解开十五座港口的谜题。",
  },
  {
    id: "lodestar",
    title: "Lodestar",
    short: "Lodestar",
    type: "开服工具",
    status: "已实测",
    tags: ["Python", "HTTP", "Minecraft"],
    description: "选好整合包，自动匹配 Java，等世界加载完再进服。",
  },
  {
    id: "abyss",
    title: "深渊远征",
    short: "远征",
    type: "合作卡牌",
    status: "调优中",
    tags: ["Python", "Roguelike", "1–5 人"],
    description: "一到五人的异步卡牌远征。倒转时间也会欠债。",
  },
  {
    id: "talking-bot",
    title: "Talking Bot",
    short: "机器人",
    type: "小钉 AI",
    status: "开发中",
    tags: ["Python", "Flask", "React"],
    description: "让钉钉群里的小钉和网页控制台共用一套插件。",
  },
  {
    id: "ninth-pixel",
    title: "第九格放映室",
    short: "放映室",
    type: "个人网站",
    status: "已发布",
    tags: ["Next.js", "TypeScript", "Canvas 2D"],
    description: "你正在逛的像素小站。找齐三张票根，去看午夜场。",
  },
  {
    id: "echoes",
    title: "MONUMENTS OF ECHOES",
    short: "叙事网页",
    type: "叙事网页",
    status: "原型",
    tags: ["React", "TypeScript", "2.5D"],
    description: "一座失联的文明档案馆。沿中轴走过六章故事，或从侧门直接翻开作品索引。",
  },
] as const;

export type Project = (typeof PROJECTS)[number];
export type ProjectId = Project["id"];
export const featured = PROJECTS.filter((p) => p.id !== "echoes");
export const experiment = PROJECTS.find((p) => p.id === "echoes")!;
