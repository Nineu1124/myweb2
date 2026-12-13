// The first three prints are always available. The next nine keep their
// numbers even when visitors find them out of order.
export const keepsakes = [
  [
    "口袋里的相片",
    "跟猫混熟了。它把一张照片夹在我的书里。",
    "摸摸猫的头，等它愿意把照片交出来。",
    "/about/?room=cat#room",
  ],
  ["留给月亮的座位", "窗边多了一盏会眨眼的小灯。", "去首页找一位一直在天上看着你的观众。", "/#orb"],
  [
    "最后一排",
    "放映机还在转，椅子上留着一点余温。",
    "找齐三张票，看到午夜场的最后一帧。",
    "/archive/#tickets",
  ],
  [
    "桌上放映机",
    "转动的双盘，很像一副圆眼镜。",
    "去放映室的作品页，看看三个镜头。",
    "/projects/ninth-pixel/",
  ],
  [
    "遗迹的门",
    "光从两座塔之间穿过，地图上多了一条路。",
    "在回响纪念碑里走过三个方向。",
    "/projects/echoes/",
  ],
  [
    "值班的小钉",
    "小钉搬上了木架，还在等下一条消息。",
    "在小钉的工作台试过三个开关。",
    "/projects/talking-bot/",
  ],
  [
    "归位灯",
    "那个小红点住进了桌上的显示器。",
    "接起电话，试试把红点送回原来的位置。",
    "/about/?room=game#room",
  ],
  [
    "末班车",
    "窗外多了一列小火车。它每晚都从这里经过。",
    "接起电话时，给它一次出走的机会。",
    "/about/?room=game#room",
  ],
  [
    "双声道",
    "唱片架多了一首曲子。猫也跟着哼了两句。",
    "带着两盘磁带接起电话。",
    "/about/?room=game#room",
  ],
] as const;
export const photos = [
  "凌晨，观测站还有一扇窗亮着。",
  "傍晚，最后一趟车沿湖开走。",
  "天刚亮，灯塔该下班了。",
] as const;
export function validBits(value: unknown, limit: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= limit
    ? value
    : 0;
}
export function projectFrames(progress: number, index: number) {
  return (progress >> (index * 3)) & 7;
}
export function seeFrame(progress: number, index: number, frame: number) {
  return progress | (1 << (index * 3 + frame));
}
export function roomBits(
  state: { affection: number; screened: boolean; studies: number; endings: number },
  tickets: number,
) {
  let mask = (state.affection >= 3 ? 1 : 0) | (tickets & 2) | (state.screened ? 4 : 0);
  for (let i = 0; i < 3; i++) if (projectFrames(state.studies, i) === 7) mask |= 1 << (3 + i);
  return mask | (state.endings << 6);
}
export const found = (mask: number, i: number) => (mask & (1 << i)) !== 0;
export function photoRoll(mask: number) {
  return [0, 1, 2, ...keepsakes.flatMap((_, i) => (found(mask, i) ? [i + 3] : []))];
}
export const finale = (mask: number) => (mask & 448) === 448;
