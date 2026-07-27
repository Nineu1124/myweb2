import SectionShell from "../_components/SectionShell";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "ABOUT",
  description: "了解 nineu 的个人介绍、履历与技术栈。",
  socialDescription: "关于我、走过的路径，以及把想法做成作品的方式。",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <SectionShell
      index="N-01"
      title="ABOUT"
      kicker="IDEA ENGINE"
      description="关于我、走过的路径，以及把想法做成作品时使用的工具。"
      tone="about"
    >
      <article className="content-stack">
        <section className="content-block intro-block">
          <p className="content-label">01 / PROFILE</p>
          <h2>你好，我是 nineu。</h2>
          <p className="lead-copy">
            想把想法变成现实——这五个字是这艘船的推进器。我在这里记录关注的方向、
            正在探索的问题，以及沿途造出来的东西。完整履历随航行逐步解密。
          </p>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">02 / EXPERIENCE</p>
              <h2>履历轨迹</h2>
            </div>
            <span className="placeholder-badge">DECLASSIFYING</span>
          </div>

          <ol className="timeline-list">
            <li>
              <span>NOW</span>
              <div>
                <h3>正在进行</h3>
                <p>建造并驾驶这艘个人飞船：一个把像素、天文与工程较真到底的静态站。</p>
              </div>
            </li>
            <li>
              <span>PAST</span>
              <div>
                <h3>此前航段</h3>
                <p>此前的教育、工作与创作经历正在整理归档，将按时间倒序陆续入册。</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">03 / TOOLKIT</p>
              <h2>工作原则</h2>
            </div>
            <span className="placeholder-badge">FIELD-TESTED</span>
          </div>

          <div className="skill-grid">
            <div>
              <span>VERIFY</span>
              <strong>先验证最冒险的假设</strong>
              <p>原型阶段就把不确定性打掉，而不是留到最后。</p>
            </div>
            <div>
              <span>HONEST</span>
              <strong>仪表必须诚实</strong>
              <p>展示的每个数字都应该是真的——本站的星图与月相都按真实天文计算。</p>
            </div>
            <div>
              <span>SUBTRACT</span>
              <strong>减法优先</strong>
              <p>每一次打磨都先删掉争夺注意力的东西，再考虑增加。</p>
            </div>
          </div>
        </section>
      </article>
    </SectionShell>
  );
}
