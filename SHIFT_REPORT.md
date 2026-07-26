# 交班报告 · 2026-07-27

> 本班按 `AUTOPILOT.md` 值守。两个 commit，全部落在「可见缺陷修复」这一最高优先级档位。
> 详细根因见 `git log` 与 `CHANGES.md` 的第零轮一节；缺陷台账在 `qa/DEFECTS.md`（gitignore 内）。

## 一、本班完成

### 1. 档案页深潜层在所有视口均无法抵达（严重，站主报告之外的新发现）

`/archive/` 的 `.archive-deep-dive` 装着四个世界的 records / projects / notes / links
**全部真实内容**（1027–2084px 高），却在 1440 / 768 / 390 三档下全部不可达：
页面不能纵向滚动，页内也没有任何可滚动容器。与此同时屏幕上的
`.archive-scroll-cue` 仍在显示 **SCROLL TO EXPLORE**、`.archive-progress` 仍标注
**SCROLL**——界面在指示一个不存在的操作，同时踩中零缺陷与诚实两条硬约束。

根因是两套布局模型互相打架，且只有一条声明穿透：

| 文件 | 模型 | 结果 |
| --- | --- | --- |
| `archive-grid.css`（先加载） | 滚动叙事：容器 relative + `min-height:200svh`、背景 fixed、舞台 100svh | 只有 `min-height` 幸存 |
| `archive-experience.css`（后加载，同特异性即胜出） | 遗留单屏：容器 `fixed`+`inset:0`+`overflow:hidden`、背景 absolute、舞台 `height:100%` | 定位与 overflow 全胜 |

于是容器成了「被钉在视口、却被拉到 2 倍视口高、再把溢出裁掉」的杂交体，
深潜层被永久封死在裁切区内。判定滚动叙事才是设计意图的三条证据：
topbar / progress / statusbar / scroll-cue / directory-overlay **五件 chrome 早已各自
`position: fixed`**（只有页面在其下滚动时才成立）；`onWheel` 只截获横向 delta 做世界切换、
纵向一律放行给原生滚动；archive-grid.css 把背景声明为 `fixed` 正是为了滚动时钉住。

修法是让后加载的文件不再与先加载的对打（三条基础规则回到滚动叙事模型），
并在移动块内显式重述舞台高度——因本文件后加载，基础值会盖过 archive-grid.css 的媒体块。

### 2. 对抗验证抓出的四条返工（本班价值最高的一段）

按手册第九节第 3 步跑了 3 维度 reviewer + 对每条 high 逐条 adversarial refute
（10 个 agent，约 123 万 token）。**6 条 high 里 3 条被驳倒、4 条属实并当轮修完**：

- **scroll-cue 是第四处同类杂交**——上一步修了三个选择器却漏了它。top 与 bottom
  同时非 auto、height 为 auto，UA 转去反解高度：1440×900 得 8px、1440×1200 得**正好 0px**，
  10px 的字撑破自己的行；且它就此钉死在视口上，滚到底时那句 SCROLL TO EXPLORE
  还挂在深潜层文字上。改回 absolute。
- **固定 HUD 没有底色**——单屏时代 HUD 背后永远是背景板，改成滚动后两屏内容从裸字下穿过：
  390 实测 `nineu` 压 `NOTE FRAGMENTS`、`MENU` 压 `MEMORY / LOG`。加渐变 scrim
  （不用 backdrop-filter，那是常驻层禁用项）。
- **短视口带碰撞**——`min-width:721px` 且 `max-height:680px`，实测 **1280×633**
  （1920×1080 笔记本 @150% 缩放）与 **1366×657**，都是极常见配置，
  **且都不在手册规定的三档之内**；statusbar 文字直接画在终端日志上。由 scrim 一并解决。
- **目录浮层在移动端锁不住背景滚动**——组件只锁 body；但本路由被 route-scroll.css 的
  `html:has(.archive-experience){overflow-y:auto}` 命中，根元素成了滚动容器，
  body 的 overflow 不再传播，锁完全失效。改为同时锁根元素与 body。

### 3. 两条排版缺陷

- `/notes/` @390：装饰引号与引文首字**零间距**。移动断点把字号缩到 0.62 倍却把网格列缩到
  0.46 倍，引号 ink 溢出正好吃掉整条 12px gap。列宽 32→43px（恢复桌面 0.9 的列宽:字号比），间距回到 10px。
- `/notes/` @768：引文 27 字断成 **25 + 2**，末行只剩两个字。加 `text-wrap: balance`，
  三档变成 [27] / [14, 13] / [9, 9, 9]。

### 4. 处置了接班时工作区里的未提交改动

上一班留下的 `archive-experience.css` 改动只删了 stage 的内层滚动条却没动容器，
会让移动端约 2900px 内容彻底失联。其原始意图（消除记录卡浮在深潜层之上的四处碰撞）
由容器回归正常流后自然达成，故并入结构性修复。

### 5. 站主截图报告的 HUD 重叠（第二轮），与由此暴露的两条

站主上传截图圈出左下角 HUD 并要求站内任何地方都不许有重叠。在 **1990×1008** 复现——
**手册规定的三档视口一条都测不出来**，这是本班第二次被同一个问题打脸（第一次是 1280×633）。

- **HUD 溢出到 micro-footer**（站主所指）：`.hud-left` / `.hud-right-footer` 撑到 y=1010，
  父级 `.cockpit-hud` 只到 y=973，溢出 37px 落进 `.micro-footer`（fixed、z-27、**无背景**）里，
  四处文字直接印在一起。根因是 `.cockpit-hud` 用 **`height` 硬上限而非 `min-height` 下限**，
  盒子无法为内容长高；0-2 把航行日志并进 `.hud-left` 后内容需要 289px 而 25vh 只给 252px。
  全站 **6 处**硬高度（home.css 一条 + experience.css 五条媒体查询）全部改成 `min-height`。
- **日期读数 `/` 撞数字**：`0.62ch` 的分隔符格子是照 `:` 调的（实测 zpix 比例 `:` 0.714、`.` 0.571），
  但 **`/` 和 `-` 的 advance 是 1.000，和数字一样宽**，被压成 62%。判定收窄为 `/[:.]/`。
- **真实天文读数第一行永远看不见**（长期存在）：`.flight-heading` 在 `.scene-camera` 里，
  相机是视口的约 1.19 倍并居中，顶部约 9.5% 恒被裁掉，`top: 5.4%` 正落在裁切带里——
  `天球 // …° · 地点` 在**任何**高度都在视口之上。第九轮特意换上的真读数有一半从未露面。改 `top: 12%`。

## 二、验收状态

- **三绿**：`npm run lint` / `npx tsc --noEmit` / `build:static + rendered-html.test.mjs`（6/6）全通过。
- **载荷**：首载 **1.430 MB**（预算 1.6 MB，与班前持平）；`out/` 3.2 MB；部署包 1.76 MB 已重打。
  档案路由 CSS 净增 502 B（预算 15 KB）。
- **视觉走查**：首页覆盖 **14 档视口**（2560×1440 / 1990×1008 / 1920×1080 / 1600×800 /
  1440×900 / 1280×633 / 1120×700 / 1024×768 / 900×600 / 820×1000 / 768×1024 / 620×800 /
  430×932 / 390×844 / 320×568）；`/archive/` 覆盖五档视口 × 每档 5 个滚动位置
  （1280×633 / 1366×657 / 1440×900 / 768×1024 / 390×844）；七条路由在 1990×1008 与 1440/768/390 全查。
  **同层文字重叠、跨层裸压、HUD 溢出、内容越出视口、裁切、意外横向滚动、断行灾难全部为 0。**
- **意外收益**：对抗验证实测 `.archive-visual` 改 fixed 让合成面积**减半**
  （scene-track 10.26 Mpx → 5.13 Mpx），帧预算是净收益。

## 三、遗留（未修复，按价值排序）

### O-01 锁滚动时页面横跳 15px（中低，先于本班存在）

`base.css` 的 `html { scrollbar-gutter: stable }` 注释写明它就是为了「锁滚动时不横移」，
但**规范上 `scrollbar-gutter` 只在 `overflow: scroll | auto` 时预留槽位，`hidden` 不预留**，
而三处锁（`AccessTransitionProvider.tsx:163`、`ArchiveExperience.tsx:353`、
`boot.css:3`）用的都是 `overflow: hidden`。实测 `clientWidth` 1425 → 1440。

已实测排除两条想当然的修法：给 body 加 `scrollbar-gutter: stable` 无效（不从 body 传播）、
把锁改挂 html 也无效（同样是 hidden）。**拟修**：锁生效前量
`innerWidth - documentElement.clientWidth` 得槽宽，锁定期间补等宽 `padding-right`，
解锁还原；三处共用一个 `app/_lib/` 小助手，`boot.css` 那处改由 BootSequence 的 JS 接管。
属结构性改动，按「提案后动手」留了冷静期。三处锁都发生在近全屏遮罩之下，故未定为阻塞。

### 对抗验证提出、经核为真但未处理的中低项（详见 `qa/DEFECTS.md` 与工作流输出）

- `touch-action: pan-y` 在移动端**禁掉了双指缩放**。原本档案页只有一屏固定面板，
  现在是 3137px 可读正文（部分文案 10–12px），值得改成 `pan-y pinch-zoom`——
  横滑切世界仍然可用。**建议下一班优先做这条**，它是可访问性问题。
- `.archive-deep-dive` 没有 live region，从深潜层切世界时播报的是舞台而非实际变化的内容。
- 移动端底部约 100px 被固定 chrome 长期遮挡，缺 `scroll-padding-bottom`，
  键盘 Tab 到底部元素会落在遮挡区。
- `.archive-record-card` 在 1440×700 一带只剩 1px 余量就会被深潜层的渐变洗到。
- `.archive-grid` 是五个共同声明选择器里**最后一个仍然撕裂**的：opacity / background-image /
  mask-image / transform 四项都被后加载文件盖掉，archive-grid.css 的指针感应网格实际是死的。
- `.archive-statusbar` 命中框横跨整个窗口宽度且无 `pointer-events: none`，
  在记录卡主按钮上压出一条死带。
- `.notes-manifesto` 有三处声明，其中 `responsive.css:397` 与 `archive.css:57` **全是死代码**
  （被 `.section-content .notes-manifesto` 的更高特异性完全盖掉），
  下一次改这里很容易改到不生效的那份。
- 移动端 `.archive-progress` 用了 `backdrop-filter: blur(8px)`——常驻层禁用项，先于本班存在。

### 结构性建议

档案页两个样式文件靠**文件加载顺序**决胜负，本班一轮就在同一机制上踩了两次
（先是容器三件套，再是 scroll-cue）。建议把 `.archive-experience` / `.archive-visual` /
`.archive-stage` / `.archive-scroll-cue` / `.archive-grid` 这五个共同声明的选择器合并到单一文件，
或用 `@layer` 让**意图**而不是**文件顺序**决定胜负。否则下一次编辑 archive-grid.css 仍会被静默覆盖。

## 四、待站主决策（存量 + 本班）

存量四项（附录 C）原样保留，未动：Zpix 字体授权、ICP 与地域、联系方式、`tmp/imagegen/` 备份。
本班新增两项：

1. **`CHANGES.md` 第八节「上线前待办」已过期**：其中第 3 条仍写着
   「ABOUT / PROJECTS / NOTES 的占位内容替换为真实履历、项目与文章」，
   但第九轮已经把这些占位清掉了。因为这一节是写给站主的对外清单，
   本班没有擅自改动，请站主确认后删改。
2. **A1「建站笔记第一篇」未开工**：手册把它列为背包最高优先级，
   但手册同时规定「台账不清零，不取新任务」，而本班全程在清缺陷台账
   （0-3 发现 2 条 + 对抗验证 4 条 + 收尾 1 条，共 7 条，全部当班修完）。
   素材已经齐备（`CHANGES.md` 里字体子集化 819KB→24KB、真实天文星图、
   轨道进近转场、815KB 图片重编码、2GB VPS 部署纪律都是可验证的真实数字），
   **建议下一班以它开工**。

## 五、给下一班的建议（按价值排序）

1. **先修 `touch-action` 禁缩放**（可访问性，改动极小），再清 O-01。
2. **然后做 A1**，notes 从空态变成一篇真文章是站点完成度上最大的一块。
3. **动档案页样式前先读本报告第三节的结构性建议**，否则大概率再踩一次层叠顺序。
4. **走查方法可直接复用**：`qa/DEFECTS.md` 末节记了本班摸索出来的一整套。
   要点：浏览器面板未显示时 `visibilityState === 'hidden'`，动画冻结在 `currentTime: 0`，
   `fill: both` 且首帧 opacity 0 的入场动画会让整页**量出来是全透明**——这是环境假象不是缺陷；
   必须先 settle（有限动画 finish、无限动画 pause）再做几何判定。
   用 `Range.getClientRects()` 的 **ink box** 而非元素 border box，并**减去尾随 letter-spacing**，
   否则 40px 触控目标和 `width:1ch` 等宽字格都会误报（本班为此排除了 3 类假阳性）。
   重建后必须带 cache-busting query 重新导航，否则浏览器拿着旧 HTML 引用旧 CSS chunk，
   会得到「改了却看不到」的假象——本班在这上面浪费过一次。
5. **三档视口不够**。本班最险的一条缺陷（statusbar 压终端日志）出现在 1280×633，
   正是 1920×1080 笔记本开 150% 缩放的真实 CSS 视口，而它**不在手册规定的三档里**。
   建议把 `max-height: 680px` 那一带纳入常规走查。
