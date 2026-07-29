export type ProjectLink = {
  label: string;
  href: string;
};

export type ProjectRecord = {
  number: "01" | "02" | "03";
  status: "SHIPPED" | "PROTOTYPE" | "ACTIVE BUILD";
  title: string;
  type: string;
  description: string;
  tags: readonly string[];
  facts: readonly string[];
  links: readonly ProjectLink[];
  visualTone: "alpha" | "beta" | "gamma";
};

/**
 * Only public, inspectable work belongs here. These descriptions intentionally
 * avoid private biography and are backed by the linked repositories.
 */
export const PROJECTS: readonly ProjectRecord[] = [
  {
    number: "01",
    status: "SHIPPED",
    title: "NINEU PERSONAL RAY",
    type: "INTERACTIVE PORTFOLIO",
    description:
      "你正在乘坐的这艘船。以真实天文状态驱动星图，把轨道进近、四个内容世界、航行日志与纯静态部署整合成一套完整的个人站体验。",
    tags: ["NEXT.JS", "REACT", "TYPESCRIPT", "CANVAS 2D"],
    facts: [
      "真实恒星时、太阳高度角与月相计算",
      "纯静态导出，无数据库与服务端运行时",
      "键盘、触控与减少动态模式完整覆盖",
    ],
    links: [
      { label: "在线演示", href: "https://nineuu.xyz" },
      { label: "源码", href: "https://github.com/Nineu1124/myweb2" },
    ],
    visualTone: "alpha",
  },
  {
    number: "02",
    status: "PROTOTYPE",
    title: "MONUMENTS OF ECHOES",
    type: "CINEMATIC WEB NARRATIVE",
    description:
      "一座在人类文明失联后仍在运行的个人档案遗迹。以六章恢复主线、左右分支和本地记忆，把电影式场景与可快速访问的作品索引放进同一个叙事系统。",
    tags: ["REACT", "TYPESCRIPT", "2.5D", "ACCESSIBILITY"],
    facts: [
      "沉浸叙事与公共档案双入口",
      "六章主线、混合轴探索与深链接",
      "无运行时 3D 引擎的轻量电影化实现",
    ],
    links: [
      { label: "源码", href: "https://github.com/Nineu1124/myweb" },
    ],
    visualTone: "beta",
  },
  {
    number: "03",
    status: "ACTIVE BUILD",
    title: "TALKING BOT / 小钉 AI",
    type: "AI CONSOLE & GAME PLATFORM",
    description:
      "以 Flask、React 和插件自动发现为核心的机器人控制台，整合 AI 对话、联网搜索、群广播，以及两套可以在网页中完整操作的长期游戏。",
    tags: ["PYTHON", "FLASK", "REACT", "PLUGIN SYSTEM"],
    facts: [
      "12 个职业与大规模可结算卡牌体系",
      "独立网页战斗、百科与长期玩家档案",
      "后端回归、内容审计与平衡实验工作流",
    ],
    links: [
      { label: "源码", href: "https://github.com/Nineu1124/talking-bot" },
    ],
    visualTone: "gamma",
  },
] as const;
