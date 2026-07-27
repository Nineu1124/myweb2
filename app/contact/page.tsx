import SectionShell from "../_components/SectionShell";
import { createPageMetadata } from "../_lib/site-metadata";

export const metadata = createPageMetadata({
  title: "CONTACT",
  description: "联系 nineu，或查看社交账号。",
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
            GitHub 信道全时开放；邮箱与社交信道正在部署，上线后会在此点亮。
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
              <strong>信道部署中</strong>
            </span>
            <em>SOON</em>
          </div>

          <div className="contact-placeholder">
            <span className="contact-index">03</span>
            <span>
              <small>SOCIAL</small>
              <strong>信道部署中</strong>
            </span>
            <em>SOON</em>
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
