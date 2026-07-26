import type { Metadata } from "next";
import SectionShell from "../_components/SectionShell";

export const metadata: Metadata = {
  title: "CONTACT",
  description: "联系 nineu，或查看社交账号。",
};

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
            这里将放置邮箱、社交账号与合作说明。当前 GitHub 已接入，其他联系方式等待你补充。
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

          <div className="contact-placeholder">
            <span className="contact-index">02</span>
            <span>
              <small>EMAIL</small>
              <strong>等待补充</strong>
            </span>
            <em>OFFLINE</em>
          </div>

          <div className="contact-placeholder">
            <span className="contact-index">03</span>
            <span>
              <small>SOCIAL</small>
              <strong>等待补充</strong>
            </span>
            <em>OFFLINE</em>
          </div>
        </div>

        <div className="availability-card">
          <span className="availability-pulse" aria-hidden="true" />
          <div>
            <p>CHANNEL STATUS</p>
            <strong>READY FOR NEW IDEAS</strong>
          </div>
          <span>HK / UTC+8</span>
        </div>
      </div>
    </SectionShell>
  );
}
