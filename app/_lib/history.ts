// Curated days only. The working version has no commit hash.
export const historyDays = [
  {
    date: "2026-07-26",
    title: "第一次公开",
    body: "把个人主页放进公开仓库。从这一天起，后来每次挪动按钮，都有了可以回头比较的版本。",
    commits: [["42ad9b15646e33d36dbbee022f755428d3b6312f", "初版"]],
  },
  {
    date: "2026-07-27",
    title: "给小屏幕腾点地方",
    body: "先修复窄屏上的文字重叠，再补上键盘操作和首屏体积检查。当天还写下了第一篇建站笔记。",
    commits: [
      ["5a16a3575625950b0cbde8b370c01ba9760a0b5c", "小屏排版"],
      ["8a97eff2087a725f82c53d92df4b000c1e82b9d8", "第一篇笔记"],
      ["52f08d9ac8d8c4f1d4df80b39ba586533b4bcf12", "体积检查"],
      ["a102a1aac0f03b3f6852710eb9ff4e9c151bfdcf", "键盘操作"],
    ],
  },
  {
    date: "2026-07-29",
    title: "作品有了自己的位置",
    body: "把公开作品的介绍、状态和源码地址整理到一起。构建时也开始检查各个页面的内容和链接。",
    commits: [["9cd10cfcf9ada350fe0d35188b6efac7ef8985d0", "作品资料与检查"]],
  },
  {
    date: "2026-12-13",
    title: "第九格放映室",
    body: "从片名里跑出来的红点，后来有了一间屋子和一部电话。三个项目各有一段可以亲手切换的画面，散场后还可以回屋看看。",
    commits: [],
  },
] as const;
export function calendarIndex(value: string | null) {
  return historyDays.findIndex((d) => "calendar-" + d.date === value);
}
