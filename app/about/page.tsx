import type { Metadata } from "next";
import SectionShell from "../_components/SectionShell";

export const metadata: Metadata = {
  title: "ABOUT",
  description: "了解 nineu 的个人介绍、履历与技术栈。",
};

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
            想把想法变成现实。这里会记录我的个人介绍、关注的方向与正在探索的问题。
            目前先保留清晰的内容位置，等你补充真实经历后即可直接替换。
          </p>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">02 / EXPERIENCE</p>
              <h2>履历轨迹</h2>
            </div>
            <span className="placeholder-badge">等待内容</span>
          </div>

          <ol className="timeline-list">
            <li>
              <span>NOW</span>
              <div>
                <h3>当前身份与方向</h3>
                <p>在这里补充你的职业、学习方向或正在投入的长期目标。</p>
              </div>
            </li>
            <li>
              <span>PAST</span>
              <div>
                <h3>重要经历</h3>
                <p>在这里补充教育、工作、开源或独立创作经历。</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">03 / TOOLKIT</p>
              <h2>技术栈</h2>
            </div>
            <span className="placeholder-badge">可随时编辑</span>
          </div>

          <div className="skill-grid">
            <div>
              <span>FRONTEND</span>
              <strong>待补充</strong>
              <p>框架、语言与界面工程能力</p>
            </div>
            <div>
              <span>BACKEND</span>
              <strong>待补充</strong>
              <p>服务端、数据与接口能力</p>
            </div>
            <div>
              <span>TOOLS</span>
              <strong>待补充</strong>
              <p>设计、协作与开发工具</p>
            </div>
          </div>
        </section>
      </article>
    </SectionShell>
  );
}
