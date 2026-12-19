// This is the six-crate paper puzzle from the essay, not a saved port.
export const manifest = ["blue", "green", "yellow", "blue", "red", "red"] as const;
export type Cargo = (typeof manifest)[number];
export const paint: Record<Cargo, string> = {
  blue: "#5198f4",
  green: "#52cd91",
  yellow: "#ffca4a",
  red: "#ff6f62",
};
export const names: Record<Cargo, string> = { blue: "蓝", green: "绿", yellow: "黄", red: "红" };
export const marks: Record<Cargo, string> = {
  blue: "圆",
  green: "三角",
  yellow: "横条",
  red: "十字",
};

export type Dock = "left" | "right" | "spare";
export type Port = { left: Cargo[]; right: Cargo[]; spare: Cargo[]; loaded: number };
export const initialPort: Port = {
  left: ["red", "blue", "green"],
  right: ["yellow", "blue", "red"],
  spare: [],
  loaded: 0,
};
export const docks: Dock[] = ["left", "spare", "right"];

export function move(port: Port, dock: Dock): Port | null {
  const [first, ...rest] = port[dock];
  if (!first) return null;
  if (first === manifest[port.loaded]) return { ...port, [dock]: rest, loaded: port.loaded + 1 };
  if (port.spare.length) return null;
  return { ...port, [dock]: rest, spare: [first] };
}

export function portHint(port: Port) {
  const { loaded, spare } = port;
  if (spare[0] === "yellow") return "先别送走蓝箱。退一步，试试先挪左岸的红箱。";
  if (loaded === 5)
    return spare.length ? "最后一只是寄放的红箱，点中间就能装船。" : "最后一只红箱还在右岸。";
  if (loaded === 4) return "还差两只红箱。寄放的那一箱也可以先上船。";
  if (loaded === 3) return "右岸的蓝箱露出来了，直接装船。";
  if (loaded === 2) return "船该收黄箱了，看看右岸。";
  if (loaded === 1) return "左岸的绿箱就在刚刚送走的蓝箱后面。";
  return spare.length
    ? "左岸现在能连送两只，寄放的先留着。"
    : "先把左岸的红箱寄放，蓝箱和绿箱就能接连上船。";
}
