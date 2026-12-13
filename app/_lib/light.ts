export const times = ["auto", "dawn", "day", "dusk", "night"] as const;
export type Phase = Exclude<(typeof times)[number], "auto">;
export const phases = { auto: "随时间", dawn: "清晨", day: "白天", dusk: "黄昏", night: "夜晚" };
export const timeOfDay = (h: number): Phase =>
  h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night";
export const light = {
  night: ["#100f1a", "#34273f", "#a76068", "#ffd6a4"],
  dawn: ["#49457e", "#a382ae", "#fcb29c", "#ffe4b5"],
  day: ["#225585", "#509abb", "#a4e0da", "#fff3b5"],
  dusk: ["#653754", "#c85f65", "#ffa16b", "#fff0b2"],
};
