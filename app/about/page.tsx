import Link from "next/link";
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
            我关注交互叙事、前端工程和可以长期运转的自动化系统。
            “想把想法变成现实”不是装饰文案，而是我的工作方式：先把问题做成可操作的模型，
            再用真实反馈把它推到能够运行、能够解释、也能够继续维护的状态。
          </p>
          <p>
            目前公开的作品横跨电影化个人网站、AI 机器人控制台和复杂游戏系统。
            它们的共同点不是技术栈，而是把视觉、规则与工程放进同一个产品判断里。
          </p>
          <Link className="text-link" href="/projects/">查看公开作品 →</Link>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">02 / EXPERIENCE</p>
              <h2>公开构建轨迹</h2>
            </div>
            <span className="placeholder-badge">PUBLIC RECORDS</span>
          </div>

          <ol className="timeline-list">
            <li>
              <span>2026</span>
              <div>
                <h3>NINEU PERSONAL RAY</h3>
                <p>把像素世界、真实天文计算、轨道转场和纯静态部署做成一套完整个人站。</p>
              </div>
            </li>
            <li>
              <span>2026</span>
              <div>
                <h3>MONUMENTS OF ECHOES</h3>
                <p>用六章叙事、混合轴探索和轻量 2.5D 场景实验电影化网页体验。</p>
              </div>
            </li>
            <li>
              <span>2026</span>
              <div>
                <h3>TALKING BOT / 小钉 AI</h3>
                <p>构建 Flask + React 机器人控制台、插件系统与两套可长期运行的网页游戏。</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">03 / TOOLKIT</p>
              <h2>能力坐标</h2>
            </div>
            <span className="placeholder-badge">BUILD SYSTEM</span>
          </div>

          <div className="skill-grid">
            <div>
              <span>PRODUCT</span>
              <strong>交互与产品判断</strong>
              <p>把世界观、信息架构和用户路径收敛成真正可操作的界面。</p>
            </div>
            <div>
              <span>FRONTEND</span>
              <strong>React / TypeScript</strong>
              <p>响应式布局、复杂动效、Canvas、无障碍和静态交付。</p>
            </div>
            <div>
              <span>SYSTEMS</span>
              <strong>Python / Flask</strong>
              <p>插件化服务、机器人接入、复杂规则系统与长期状态。</p>
            </div>
            <div>
              <span>QUALITY</span>
              <strong>验证与维护</strong>
              <p>自动化测试、性能预算、异常降级和可重复部署。</p>
            </div>
          </div>
        </section>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">04 / PRINCIPLES</p>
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
              <p>展示的数字必须有来源；估计值要明确说明边界。</p>
            </div>
            <div>
              <span>SUBTRACT</span>
              <strong>减法优先</strong>
              <p>先删掉争夺注意力的东西，再判断还需要增加什么。</p>
            </div>
          </div>
        </section>
      </article>
    </SectionShell>
  );
}
