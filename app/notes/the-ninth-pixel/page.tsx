import { Margin } from "../../_components/Print";
import { Passage } from "../../_components/Projection";
import { NextScene, OriginLink } from "../../_components/NextScene";
import SectionShell from "../../_components/SectionShell";
import StructuredData from "../../_components/StructuredData";
import { createPageMetadata } from "../../_lib/site-metadata";

const title = "第九颗像素逃到哪里去了";
const date = "2026-12-13";
const path = "/notes/the-ninth-pixel/";
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://nineuu.xyz").origin;
export const metadata = createPageMetadata({
  title,
  description: "拆开放映室，看看一颗像素怎样从名字旁边跑进一个复选框。",
  socialDescription: "一幅夜景、一台放映机、一个坐不住的句号。",
  path,
  kind: "article",
  publishedTime: date,
  modifiedTime: date,
});
export default function Note() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          author: { "@type": "Person", name: "nineu", url: origin + "/" },
          datePublished: date,
          dateModified: date,
          image: origin + "/og.png",
          mainEntityOfPage: origin + path,
          inLanguage: "zh-CN",
        }}
      />
      <SectionShell tone="notes" title={title} description="放映室制作手记　/　第一卷">
        <div className="history-caption">
          <time dateTime={date}>2026.12.13</time>
          <Margin>读到最后一节时，留意一下天上的月亮。那位观众比你先到。</Margin>
        </div>
        <nav className="contents" aria-label="文章目录">
          <a href="#grid">01 句号</a>
          <a href="#night">02 夜景</a>
          <a href="#switch">03 开关</a>
          <a href="#ending">04 散场</a>
        </nav>
        <article>
          <section id="grid" className="content-block">
            <p className="content-label">01　/　TYPE</p>
            <h2>一个不肯待在原处的句号</h2>
            <p>
              把 nineu
              放大到一整屏，再往后退几步。名字的右边有个小方阵，八颗米白，一颗红。它们本来很整齐，直到我在下面画了个复选框。
            </p>
            <p>
              那个空框和红色像素差不多大。要是勾选时，上面就少一颗呢？再让机器一口咬定九格齐全。这样一来，哪怕没有人物介绍，你也已经认识了放映室里最爱撒谎的家伙。
            </p>
          </section>
          <section id="night" className="content-block">
            <p className="content-label">02　/　NIGHT SHIFT</p>
            <h2>把最亮的地方留给读者</h2>
            <p>
              我想画一座夜里还亮着灯的山。月亮在左上，天文台压在右下，电线垂向山谷。正中间那片没画满的地方，是菜单。
            </p>
            <p>
              画山的时候我只用了几种颜色。两个色块交界的地方，隔一个点换一次颜色。近看像棋格，远一点就有了雾。这样，月亮的暗面和天文台的圆顶能说同一种语言。
            </p>
            <p>
              手机给我的难题更有意思。直接裁掉画面的左右两边，月亮和天文台正好一起消失。于是我把月亮提到名字上方，山谷降到按钮下面。它们换了座位，菜单还在正中。
            </p>
          </section>
          <section id="switch" className="content-block">
            <p className="content-label">03　/　PROOF</p>
            <h2>开关应该先把自己的事做好</h2>
            <p>
              机器可以撒谎，开关得诚实。点击「显示作者批注」时，选中状态和批注立即更新。红点在空中飞的那一小段时间里，你照样能点开项目、取消勾选，或者直接离开。
            </p>
            <p>
              为了让人能把带批注的那一面分享出去，我把它写进了地址栏。看到 <code>?view=proof</code>
              ，你就知道自己在看校样。去掉这段，作品和链接都还在。
            </p>
            <p>有的人只想看源码。对他们来说，最好的隐藏机关就是从头到尾都没挡过路。</p>
          </section>
          <section id="ending" className="content-block">
            <p className="content-label">04　/　CUT</p>
            <h2>散场以后，谁在看电影？</h2>
            <p>
              有一截被剪掉的画面，左边是放映机，右边是银幕。我把这截胶片切成三段，分别错开了一点。在剪辑台上把光束接起来，就能看清楚夹在中间的那位小演员。
            </p>
            <p>还有一件事。画月亮的时候，我总觉得它也在朝这边看。所以我给它留了一张票。</p>
          </section>
        </article>
        <NextScene kind="cut" />
        <div className="actions">
          <OriginLink />
          <Passage href="/notes/">← 返回笔记</Passage>
        </div>
      </SectionShell>
    </>
  );
}
