"use client";
import { useState } from "react";
import type { ProjectId, StudyId } from "../_lib/projects";
import { LabelArt } from "./LabelArt";

type Sample = Exclude<ProjectId, StudyId>;
const packs = [
  ["RLCraft", "1.12.2", "Forge", "8"],
  ["GTNH", "1.7.10", "Forge + RFB", "17"],
  ["ATM10", "1.21.1", "NeoForge", "21"],
  ["Better MC", "1.20.1", "Forge", "17"],
  ["Prominence II", "1.20.1", "Fabric", "17"],
  ["FTB Evolution", "1.21.1", "NeoForge", "21"],
];
function Packs() {
  const [index, select] = useState(1);
  const [name, version, loader, java] = packs[index];
  return (
    <>
      <h2>这包该用哪个 Java？</h2>
      <div className="bench-keys">
        {packs.map(([pack], i) => (
          <button key={pack} aria-pressed={i === index} onClick={() => select(i)}>
            {pack}
          </button>
        ))}
      </div>
      <output key={index}>
        {name}　/　{version}　/　{loader}　→　Java {java}
      </output>
      <p>选一款整合包，查看开服实测时的版本搭配。</p>
    </>
  );
}
function Cargo() {
  const [weights, arrange] = useState([3, 1, 1]);
  const [selected, choose] = useState<number | null>(null);
  const moment = weights[2] - weights[0];
  function pick(i: number) {
    if (selected === null) return choose(i);
    const next = weights.slice();
    [next[i], next[selected]] = [next[selected], next[i]];
    arrange(next);
    choose(null);
  }
  return (
    <>
      <h2>让这条船平稳出港</h2>
      <p>点两只箱子交换位置。船左、船中、船右的力臂分别为 −1、0、1。</p>
      <div className="bench-keys cargo" data-tilt={Math.sign(moment)}>
        {weights.map((weight, i) => (
          <button key={i} onClick={() => pick(i)} aria-pressed={selected === i}>
            {["左", "中", "右"][i]}　× {weight}
          </button>
        ))}
      </div>
      <output key={weights.join()}>
        {moment === 0 ? "船身平了，可以出港。" : moment > 0 ? "右舷下沉" : "左舷下沉"}　力矩{" "}
        {moment}
      </output>
    </>
  );
}
function Rewind() {
  const [step, set] = useState(0);
  const [hp, shield, debt] = [
    [48, 0, 0],
    [48, 0, 0],
    [36, 17, 0],
    [48, 0, 1],
  ][step];
  return (
    <>
      <h2>时术师的时间锚</h2>
      <output key={step}>
        生命 {hp}　格挡 {shield}　时间债务 {debt}
      </output>
      <p aria-live="polite">
        {
          [
            "用两张牌，重演一次回溯测试。",
            "锚点已记住当前生命和格挡。",
            "损失 12 点生命，再获得 17 点格挡。要回去吗？",
            "生命恢复了，格挡也清零了。多出的一笔债，留在了现在。",
          ][step]
        }
      </p>
      <div className="bench-keys">
        <button onClick={() => set((step + 1) % 4)}>
          {["打出「引火」", "经历战斗", "打出「仪轨」", "再来一次"][step]} →
        </button>
      </div>
    </>
  );
}
function Queue() {
  const [step, set] = useState(0);
  return (
    <>
      <h2>提交到一半，连接断了</h2>
      <div className="bench-lanes" aria-live="polite">
        <output>
          feature　{["提交中　›　暂存排队", "中断　·　结果未知", "人工核对 HEAD　·　已提交"][step]}
        </output>
        <output>review　{step === 0 ? "正在暂存" : "暂存完成"}</output>
      </div>
      <p>
        {
          [
            "两棵工作树独立运行。试着打断第一棵里的提交。",
            "先确认这次提交有没有落盘，再决定下一步。",
            "这次只是回执丢了。无需重新提交。",
          ][step]
        }
      </p>
      <div className="bench-keys">
        <button onClick={() => set((step + 1) % 3)}>
          {["模拟中断", "核对提交记录", "重置队列"][step]} →
        </button>
      </div>
    </>
  );
}
const benches = { tsukiori: Queue, "white-sail-bay": Cargo, lodestar: Packs, abyss: Rewind };
export function CaseBench({ id }: { id: Sample }) {
  const Demo = benches[id];
  return (
    <section className="case-bench enhanced" aria-label="作品演示">
      <div className="bench-print">
        <LabelArt id={id} />
      </div>
      <div className="bench-panel">
        <div className="meta">{id === "lodestar" ? "实测对照" : "交互示意"}</div>
        <Demo />
      </div>
    </section>
  );
}
