import SectionShell from "../_components/SectionShell";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "CONTACT",
  description: "通过 GitHub 联系 nineu，提交问题或查看公开作品。",
  socialDescription: "一起把想法往前推进。",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <SectionShell
      index="N-04"
      title="CONTACT"
      kicker="OPEN CHANNEL"
      description="如果你有一个值得实现的想法，欢迎发来信号。"
      tone="contact"
    >
      <div className="content-stack contact-stack">
        <section className="content-block contact-intro">
          <p className="content-label">COMMUNICATION CHANNEL</p>
          <h2>一起把想法往前推进。</h2>
          <p className="lead-copy">
            当前公开联络入口统一放在 GitHub。关于本站、开源项目或一次可能的协作，
            都可以从对应仓库的 Issue 开始；带上背景、目标和限制，会更容易快速进入问题本身。
          </p>
        </section>

        <div className="contact-list">
          <a href="https://github.com/Nineu1124" target="_blank" rel="noreferrer">
            <span className="contact-index">01</span>
            <span>
              <small>GITHUB</small>
              <strong>@Nineu1124</strong>
            </span>
            <em aria-hidden="true">↗</em>
          </a>

          <a
            href="https://github.com/Nineu1124/myweb2/issues/new"
            target="_blank"
            rel="noreferrer"
          >
            <span className="contact-index">02</span>
            <span>
              <small>PROJECT ISSUE</small>
              <strong>提交问题或协作上下文</strong>
            </span>
            <em aria-hidden="true">↗</em>
          </a>

          <a
            href="https://github.com/Nineu1124?tab=repositories"
            target="_blank"
            rel="noreferrer"
          >
            <span className="contact-index">03</span>
            <span>
              <small>PUBLIC ARCHIVE</small>
              <strong>浏览全部公开仓库</strong>
            </span>
            <em aria-hidden="true">↗</em>
          </a>
        </div>

        <section className="content-block">
          <div className="content-heading-row">
            <div>
              <p className="content-label">BEFORE TRANSMISSION</p>
              <h2>让一次沟通更有效</h2>
            </div>
          </div>
          <div className="skill-grid">
            <div>
              <span>CONTEXT</span>
              <strong>先说背景</strong>
              <p>你正在解决什么问题，为什么现在值得做。</p>
            </div>
            <div>
              <span>OUTCOME</span>
              <strong>说明目标</strong>
              <p>期待得到建议、原型、实现，还是一次共同判断。</p>
            </div>
            <div>
              <span>BOUNDARY</span>
              <strong>带上限制</strong>
              <p>时间、技术、预算和不能改变的条件，都属于有效信息。</p>
            </div>
          </div>
        </section>

        <div className="availability-card">
          <span className="availability-pulse" aria-hidden="true" />
          <div>
            <p>CHANNEL STATUS</p>
            <strong>PUBLIC / ASYNC</strong>
          </div>
          <span>HK / UTC+8</span>
        </div>
      </div>
    </SectionShell>
  );
}
