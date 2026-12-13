import { createPageMetadata } from "../_lib/site-metadata";
import { Passage } from "../_components/Projection";
import { Margin, github } from "../_components/Print";
import SectionShell from "../_components/SectionShell";
import { Emblem } from "../_components/Emblem";

export const metadata = createPageMetadata({
  title: "联系我",
  description: "在 GitHub 找到 nineu，查看公开仓库，提交问题或分享合作想法。",
  socialDescription: "在 GitHub 找我，聊聊你想做的东西。",
  path: "/contact/",
});
export default function Contact() {
  return (
    <SectionShell tone="contact">
      <section className="cut">
        <div className="cut-copy">
          <h2>在 GitHub 找我。</h2>
          <p>
            我的用户名是 <strong>@Nineu1124</strong>
            。要是网站哪里卡住了，或者你有个想一起做的项目，可以给我开一条 Issue。
          </p>
          <p className="red">Issue 对所有人公开，请不要填写私人信息。</p>
          <div className="addresses">
            <Passage href={github}>
              <span>01</span>GitHub 主页
            </Passage>
            <Passage href={github + "/myweb2/issues/new"}>
              <span>02</span>新建公开 Issue
            </Passage>
            <Passage href={github + "?tab=repositories"}>
              <span>03</span>全部仓库
            </Passage>
          </div>
        </div>
        <div className="edge">
          <Emblem kind="signal" />
          <Margin>说说你想做什么、试过什么，还有什么限制。画一张草图也很好。</Margin>
        </div>
      </section>
    </SectionShell>
  );
}
