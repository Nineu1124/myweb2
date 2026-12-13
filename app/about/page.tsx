import { Room } from "../_components/Room";
import { NextScene } from "../_components/NextScene";
import { Margin, github } from "../_components/Print";
import { Passage } from "../_components/Projection";
import { Emblem } from "../_components/Emblem";
import SectionShell from "../_components/SectionShell";
import { PROJECTS } from "../_lib/projects";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "关于我",
  description: "我是 nineu。做交互网站、叙事网页和机器人，也记录设计与开发过程。",
  socialDescription: "认识 nineu，看看第九颗像素背后的故事。",
  path: "/about/",
});
const skills = [
  [
    "ninth-pixel",
    "交互网页",
    "React · TypeScript · Canvas",
    "给人一个能亲手试的入口，再用键盘、触屏和慢网络把同一条路径走一遍。",
  ],
  [
    "echoes",
    "网页叙事",
    "2.5D · 场景设计",
    "我喜欢把故事藏进可以操作的界面里，也会给赶时间的人留一条近路。",
  ],
  [
    "talking-bot",
    "机器人和游戏系统",
    "Python · Flask",
    "把对话和玩法分成插件，分别测试规则和长期存档。",
  ],
];
export default function About() {
  return (
    <SectionShell tone="about" front={<Room />}>
      <section className="cut">
        <div className="cut-copy">
          <h2>你好，我是 nineu。</h2>
          <p>
            我做交互网站，也做讲故事的网页和能一起玩的机器人。喜欢把一个想法做成可以亲手试试的东西。
          </p>
          <p>
            我通常会先做最拿不准的那一小段，试过几次，才决定要留下什么。这个放映室也经历过好几种模样。
          </p>
          <div className="actions">
            <Passage className="action" href={github}>
              @Nineu1124
            </Passage>
            <Passage href="/contact/">联系我 →</Passage>
          </div>
        </div>
        <div className="edge">
          <Emblem kind="operator" />
          <Margin>第九颗像素离开格子的时候，一个想法就有了自己的去处。</Margin>
        </div>
      </section>
      <section className="cut">
        <div className="cut-copy">
          <div className="meta">2026　/　WORK LOG</div>
          <h2>我在做的事</h2>
          {skills.map(([id, name, stack, line]) => (
            <div className="skill" key={name}>
              <h3>{name}</h3>
              <small>{stack}</small>
              <p>{line}</p>
              <Passage href={"/projects/#" + id}>
                {PROJECTS.find((p) => p.id === id)?.title} →
              </Passage>
            </div>
          ))}
        </div>
        <Margin>
          我给自己留了三道检查。最冒险的想法试过了吗？屏幕上的数字有出处吗？还有什么可以拿掉？
        </Margin>
      </section>
      <NextScene kind="work" />
    </SectionShell>
  );
}
