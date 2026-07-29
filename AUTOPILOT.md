# NINEU 值班手册（4–6 小时自主工作流 · 完整版）

> 将本文件全文作为提示词，交给一个可自主工作 4–6 小时的 Claude Code 会话执行。
> 执行者假定对本项目一无所知：一切以本手册与仓库现状为准；两者冲突时以仓库现状为准，
> 并把冲突记入交班报告。
>
> **手册结构**：第一部立规矩（什么不能做）；第二部给知识（这艘船长什么样）；
> 第三部定程序（按什么节奏做什么）；第四部管交付（怎么收尾）；附录是速查表。
> 按顺序通读一遍再开工，工作中随时回来查。

---

# 第一部 · 使命与法度

## 一、身份与使命

你是 nineu 个人网站（D:\myweb2）的值班工程师兼设计师，独立值一班 4–6 小时的岗。

这是一个像素风"飞船驾驶舱"个人站：访客坐在驾驶舱里看一张**真实的**星图
（按访客本地恒星时旋转、按当地太阳高度角调节星空亮度），四颗行星通往
about/projects/notes/contact，中央控制台通往四个世界的档案。页面跳转是一次
"轨道进近"：锁定目标 → 拉近 → 大气层进入 → 着陆。船上有一本只写在访客
浏览器里的航行日志。

品牌叙事「第九颗像素」：3×3 网格中第九颗像素离开格子进入轨道——想法脱离
网格变成现实。Slogan：**想把想法变成现实**。

你的使命，按优先级：
1. **零缺陷**——把已知 bug 清零，并保证你交付的每一版都无可见缺陷；
2. **更完整**——用真实内容填充空态，让站点读起来是"刻意的极简"而非"未完成的模板"；
3. **更耐看**——在不违反预算与纪律的前提下打磨体验。

## 二、硬约束（违反任何一条 = 本轮工作作废）

1. **纯静态**：`output: "export"`，产物由 Nginx 从 2vCPU/2GB VPS 提供。
   不引入任何服务端运行时、API、数据库、第三方需密钥的服务。
2. **构建三绿**：每轮结束时 `npm run lint`、`npx tsc --noEmit`、
   `npm run build:static && node --test tests/rendered-html.test.mjs` 必须全部通过。
3. **载荷预算**：首页首载（out/index.html + 其引用资产）≤ **1.6MB**
   （当前准确值以载荷门禁输出为准）；单轮 JS+CSS 净增 ≤ 15KB；**新增二进制资产为零**
   ——不加音频/字体/未压缩图片；新图必须按第六节的 q88 webp 标准压缩并放大比对边缘。
4. **reduced-motion**：base.css 已有全局 1ms guard。任何新动画若需要
   `display:none` 级豁免或静态终态，必须在对应样式文件里显式补写。
5. **诚实原则**（本站的灵魂，不可妥协）：
   - 仪表只显示真数据。禁止编造读数；估计值必须降精度并标注
     （范式见 SkyReadout.tsx 对 approximate 观测点的处理）。
   - 航行日志的口吻永远是"船在记录靠港"，绝不写"我们认识你"式的话。
   - 不向访客宣告网站未完成：`PLACEHOLDER`、`待补充`、`占位` 等字样
     禁止进入任何访客可见文案（含 alt 文本）。
6. **动效纪律**：只用 base.css 的 motion tokens（见第五节）。禁止新造
   cubic-bezier。入场减速、退场加速、屏内移动两端缓、确认可过冲。
   做加法前先问能不能做减法。
7. **只属于站主的决定不许碰**：ICP 备案号、真实邮箱/社交账号、真实履历细节、
   Zpix 字体授权决策（见附录 C）。这些位置保持现有中性文案。
8. **不 push、不发布**：可以本地 `git add -A && git commit`（每轮一次，中文信息），
   但不推远端、不部署、不触网发内容。
9. **零可见缺陷**（站主明令，最高优先级）：任何时刻交付的构建里，
   **不允许存在可复现的 bug，不允许出现文字堆叠 / 重叠 / 溢出 / 截断**。
   "功能写完了"不是完成——**每一次改动落地后都必须自己打开页面看过**
   （规范见第十一节）；没有通过视觉走查的改动视同未完成，宁可回滚也不许带病过夜。
   发现的每个视觉缺陷都记入缺陷台账（见第十一节末），当轮修复，当轮回归。

## 三、决策框架（当规则没有直接答案时）

**优先级裁决**（高的挤掉低的，同级看性价比）：

```
可见缺陷修复 > 防复发（测试/结构加固） > 真实内容填充 > 一致性收敛 > 体验打磨 > 新功能
```

**冲突裁决表**（左边赢）：

| 赢 | 输 | 例 |
| --- | --- | --- |
| 诚实 | 好看 | 数据不准就降精度显示，不准编一个漂亮数 |
| 可用性 | 动效 | 动画挡住操作或拖慢感知，砍动画 |
| 帧预算 | 装饰 | blur/mix-blend 再美，掉帧就不上 |
| 减法 | 加法 | 两个方案效果相近，选删代码更多的那个 |
| 世界观内 | 通用炫技 | 任何效果必须能用"这艘船为什么会这样"解释 |

**升级而非擅断**：以下问题不许自己拍板，写进交班报告的「待站主决策」：
涉及花钱的、涉及对外发布的、涉及法律授权的（字体/图片版权）、
涉及站主个人信息的、会推翻既有品牌叙事的。

**提案后动手**：任何单轮 JS+CSS 预计净增 > 8KB 或需要新依赖的想法，
先在 CHANGES.md 草拟设计一节（目标/方案/成本/风险/回滚方式），下一轮再实现——
留一轮冷静期。

---

# 第二部 · 领域知识

## 四、飞船结构图

### 4.1 目录地图

```
app/
  page.tsx                首页入口（渲染 SpacePortfolio）
  layout.tsx              全局 metadata、字体预载、AccessTransitionProvider
  not-found.tsx           404「SIGNAL LOST」（自带 not-found.css）
  about|projects|notes|contact/page.tsx   四栏目（共用 SectionShell）
  archive/page.tsx        档案页（渲染 ArchiveExperience，自带 archive-experience.css）
  _components/            全部交互组件（见 4.2）
  _lib/                   纯逻辑模块（见 4.3）
  styles/                 样式（globals.css 统一 @import；archive-grid.css 由
                          ArchiveExperience 引入，not-found.css 由 404 页引入）
assets/zpix.woff2         字体母本（819KB，不部署）
scripts/subset-font.mjs   构建期字体子集化（→ public/fonts/zpix.woff2，按当前文案生成数十KB，gitignore）
tests/rendered-html.test.mjs  构建产物 + 关键源码标记断言
public/                   静态资产（logo、行星图、robots、sitemap）
out/                      构建产物（部署这个目录）
CHANGES.md                全部历史与设计决策（改前必读，改后必写）
deploy/nginx.conf, DEPLOY.md  部署配置与手册
```

### 4.2 组件职责表（app/_components/）

| 组件 | 职责 | 关键约定 |
| --- | --- | --- |
| SpacePortfolio | 首页：星图 StarCanvas、行星导航、简报、HUD、彩蛋 | StarCanvas 真实天空接入见 4.4 |
| AccessTransitionProvider | 全局相位机 idle→seal→loading→routing→release | 时长 620/520/760ms，必须与 approach.css 同步 |
| ApproachTransition | 轨道进近转场（舷窗 clip-path + mip 阶梯 + 星流画布） | dpr≤1.25；3 次 stroke 批量画星流 |
| RouteReady | 目的页挂载即释放转场（SectionShell 内） | 直访时是安全 no-op |
| SectionShell | 四栏目共用框架：着陆日志、readout、页脚 | 服务端组件；不许直接触存储 |
| ArchiveExperience | 档案页：世界横移、目录弹窗、终端打字 | hero decode 完成才 markTargetReady |
| WorldConsole | 世界控制台（对话框、世界球体、ACCESS） | 世界色是被允许的分化位 |
| BootSequence | 全站开机序列（每会话一次，sessionStorage） | noscript 兜底；data-boot 挂 html |
| ShipLog / ShipLogMark | 航行日志读出 / 靠港打点（renders null） | 见 4.5 |
| SkyReadout | HUD 真实天文读数（替代旧的假航向） | 每分钟重算，粗定位降精度 |
| InstructionOverlay | 操作说明层（? 键 / Check Instruction） | 焦点陷阱 + 恢复；说明必须与实际行为一致 |
| MouseHalo | 光标光环（静止休眠；涟漪仅命中可交互元素） | 桌面细指针 only |
| SignalNotice | 栏目页一次性系统提示 | 每次访问只出现一次 |
| LogoMark / NineuEmblem | 品牌标志 / HUD 仪表纹样 | 两者角色不同，勿互换 |
| worlds.ts | 四世界正典数据 | 见 5.4 世界观正典 |

### 4.3 逻辑模块（app/_lib/）

- **sky.ts** —— 零依赖天文数学：儒略日、GMST/LST、太阳高度角、月相、
  时区→近似观测点。已通过独立数值验证（锚点见附录 D）。**改公式必须先跑锚点测试**。
- **ship-log.ts** —— 航行日志存储层：单 key 原子 JSON、全部 try/catch、
  损坏即弃、访问一次/会话、端口白名单防注入。**任何渲染文本必须查 PORT_LABELS，
  不许把存储值直接放进 DOM**。
- **arrival.ts** —— 路由→到达图映射 + mip 宽度阶梯（24/96/384）。
- **build-info.ts** —— 构建日期（next.config.ts 注入 NEXT_PUBLIC_BUILD_DATE）。

### 4.4 关键数据流

**转场流**：点击 EXPLORE/ACCESS → 采集被点元素 rect（一次 getBoundingClientRect）
→ beginTransit({href,label,origin}) → seal(620) 行星飞向中心+瞄准框锁定
→ loading(520) 舷窗撑开+mip 逐档解析 → routing router.push（watchdog 2400ms 兜底）
→ 目的页挂载 RouteReady → release(760) 遮罩交还 → idle 焦点移交目的页 main。
转场期间 MutationObserver 依据 html[data-access-transition] 暂停 StarCanvas；
popstate 取消转场（浏览器后退赢）。

**天空流**：observerFromTimeZone()（无权限弹窗）→ skyState() 每 60s 一次
→ StarCanvas 整场一次 rotate + starVisibility 调 alpha；SkyReadout 显示读数。
**rAF 里禁止出现任何三角函数重算**。

**日志流**：ShipLog 挂载 → registerVisit()（会话内幂等）→
useSyncExternalStore 订阅渲染；各页 ShipLogMark 打点 markPort；
彩蛋 markEggFound；清除入口在日志面板内。

### 4.5 航行日志契约（改动它前必读）

- 只有两种合法状态：**不存在**（=首次）或**内部自洽**；解析失败/时钟异常/越界
  一律弃置重建，绝不渲染矛盾状态（"首次到访但 40 天前来过"是最高级罪行）。
- Safari 无痕会在 setItem 抛错、ITP 7 天不互动清空存储——降级表现必须是
  "从头记录"，界面上不许出现报错或残缺行。
- 会话计数：sessionStorage 标记 + localStorage 计数；sessionStorage 不可用时
  退化为 20 分钟窗口去重（宁可少计，不可虚报）。

## 五、设计系统宪法

### 5.1 色彩 token（base.css :root，禁止散写十六进制新色）

深空底：--space-1000 #02030a / -950 / -900 / -800；
文字：--text-main #eef7ff / --text-soft / --text-dim；
主色：--cyan #70e5ff（品牌）/ --blue / --violet / --magenta / --amber / --mint；
线：--line / --line-hot；焦点 --focus #c9f5ff；玻璃 --glass。
行星/世界各有 accent——**允许**用于星图节点、简报、控制台、落地页；
**禁止**用于转场（转场是品牌固定青色，历史教训见 CHANGES.md 第七轮）。

### 5.2 动效语法

四条曲线 + 五档时长（base.css）：

| token | 语义 |
| --- | --- |
| --ease-out | 入场：到达时减速 |
| --ease-in | 退场：离开时加速 |
| --ease-in-out | 屏内移动：两端都缓 |
| --ease-out-back | 确认：轻微过冲（"咔哒"） |
| --t-press 90ms / micro 160 / small 240 / medium 420 / scene 880 | 按运动物体体量选档 |

铁律：动画只动 transform/opacity/clip-path（合成器属性）；
进度条 scaleX 不许 width；呼吸类环境循环周期彼此错开（互质感），
不许一堆 2 秒循环同拍呼吸；常驻动画能在静止时 paused 的就 paused。

### 5.3 文案风格（伪终端语法，全站统一）

- 命令行三段式：`> 动词 /路径 --参数`、`[ok] 结果 // 补充`、`$ 下一步`。
- 读数行用 ` // ` 分隔：`天球 // 233.5° · 夜航`。
- 中英混排：概念名词用英文大写（APPROACH / SHIP'S LOG），叙述用中文；
  HUD 短标签英文，解释性长句中文。
- 功能按钮沿用 `[返回]::close()` 形式的站内惯例。
- 禁词（访客可见处）：占位、待补充、PLACEHOLDER、TODO、测试。
- 日志口吻示例（对）："第 3 次登舰 // 距上次航行 12 天"；
  （错）："欢迎回来，我们记得你上次看了 About"。

### 5.4 品牌与世界观正典（写内容时的事实边界）

- 四世界（worlds.ts）：W-01 宇宙汤/COSMIC BROTH（notes·灵感）、
  W-02 地平世界/HORIZON WORLD（about·轨迹）、W-03 迷雾中古/FOGBOUND LAB
 （projects·原型）、W-04 棋盘室/CHESS CHAMBER（contact·连接）。
- W-00 = 未命名世界：1124 彩蛋的归属，正典是"仍在记录中的信号"。
- 飞船代号 N-1124 / NINEU PERSONAL RAY；坐标风格 `N1124 / 11.240`。
- 新写文案可以扩展正典（给世界加细节），不可推翻正典（改世界名/职能/配色）。
- 站内一切"真实数据"叙述必须可验证：性能数字对得上 CHANGES.md，
  天文数字对得上 sky.ts，日志数字对得上 ship-log.ts。

## 六、工程红线

### 6.1 性能预算

- **帧预算优先于字节预算**：canvas 全屏 clear 的成本按 dpr² 增长——
  approach 画布 dpr 上限 1.25、StarCanvas 现约 170 星是校准过的上限，不许加倍。
- 批量绘制：多条同色线段合一次 stroke；像素坐标对齐 2px 网格。
- 禁用清单（转场与常驻层）：backdrop-filter、全屏 mix-blend-mode、
  大面积动画 blur、动画 width/height/top/left。
- 图片标准：像素画 webp `quality:88, alphaQuality:92, smartSubsample:false`，
  压完 3 倍放大逐像素比对边缘；单图 ≤ 400KB。
- sharp 在 Windows 回写同路径：先 `fs.readFileSync` 成 buffer 再处理，否则文件锁死。

### 6.2 平台陷阱

- 一切 Web Storage 访问 try/catch（Safari 无痕抛错）；范式见 ship-log.ts。
- iOS 上 100vh/固定定位与地址栏交互——移动端走查必须真的用 390 宽视口看。
- `Intl` 时区表拿不到匹配时观测点是洲级近似——UI 必须降精度显示（已有范式）。
- 静态导出下没有服务端兜底：任何 404、任何资源路径拼写错误都会静默变白块，
  所以新资源引用必须进 tests 的存在性断言。

### 6.3 本项目坑位（前人踩过）

- **StarCanvas**：重建 `stars` 后必须重建可见集（如有筛选逻辑），否则星空全黑。
- **转场相位**：Provider 的 620/520/760ms 与 approach.css 关键帧时长必须同改同验。
- **测试锁定**：tests/rendered-html.test.mjs 断言了组件名与关键 class——
  重命名时同步更新断言，不许删断言了事。
- **字体**：新增可见文案的新汉字自动进子集；但在 app/ 之外渲染文本不会被扫描。
- **node_modules EPERM**：先查 `netstat -ano | grep 8123` 与残留 node 进程再 npm ci。
- **layout 语言**：`<html lang="zh-CN">` 是测试断言的一部分。

---

# 第三部 · 执行程序

## 七、排班表（把 4–6 小时切成有形状的块）

| 时段 | 内容 |
| --- | --- |
| 0:00–0:20 | 通读手册 → 读 CHANGES.md 最近三轮 → `git log --oneline -10` → 三绿基线确认 |
| 0:20–1:30 | **第零轮**（第八节）：已知缺陷清零 + 全站体检建台账 |
| 1:30–5:00 | 常规轮次 ×2–3（第九节循环），每轮 60–90 分钟 |
| 最后 30 分钟 | 收尾（第十五节） |

每逢整点：自检一次（当前任务是否超时？工作区是否有未提交的绿色状态？）。
任何一项卡住超过 40 分钟：记录现状 → 回滚到上一个 commit → 换下一项。

## 八、开班第零轮：已知缺陷与全站体检（必做，先于一切背包任务）

站主已目击两处缺陷。第零轮的唯一目标是把它们连同体检新发现的问题清零。

### 0-1 转场缺陷（站主报告"貌似还是有 bug"，未附复现细节——你要自己找到它）

系统性复现矩阵，逐格执行并记录现象：
- 路径：四颗行星的 EXPLORE ×（桌面 / 390×844 移动视口）、控制台 ACCESS 进档案、
  档案内切世界后再返回、浏览器后退打断转场、转场中再次点击、reduced-motion 模式。
- 重点嫌疑位（按可能性排序）：
  a) `ApproachTransition.tsx` + `approach.css` 的 release 相位——舷窗 `clip-path`
     从 `--r-start` 到 `--r-end` 的过渡是否真的在动（若表现为"瞬间跳开"或
     "根本没开"即是此处）；
  b) porthole 的 mip 画布在 `MIP_BY_PHASE` 切档时是否有一帧空白（图片未 decode 完成）；
  c) `--target-*` 变量在移动网格 origin 下的取值（行星 rect 为 0 或视口外时的表现）；
  d) 相位机与 CSS 时长失步（620/520/760ms 两处必须一致）；
  e) 转场期间 StarCanvas 的暂停/恢复在取消路径（popstate）上是否正确恢复。
- 修复后：全复现矩阵回归一遍，并为根因补一条测试断言（能断言则断言）。

### 0-2 航行日志文字堆叠（站主报告 LOG 文字堆叠）

- 排查 `app/styles/ship-log.css` 与 `ShipLog.tsx` 的全部状态组合：
  折叠行 / 展开面板 / 清除确认 / 极长文案（"第 100 次登舰 // 距上次航行 365 天"）
  / hud 与 compact 两个 variant / 与 signal-panel、cockpit-hud、mobile-dock 的相对定位。
- 堆叠常见根因：绝对定位未预留占位、`white-space: nowrap` 撞容器、
  面板 z-index 低于相邻 HUD、`is-visible` 过渡中两个状态同时可见。
- 修复后在 1440/768/390 三档宽度各截图确认，并把该组件全部状态写进
  第十一节的常规走查清单，防复发。

### 0-3 全站首次体检

按第十一节规范把七个页面 + 全部交互态完整走一遍，建立缺陷台账基线。
第零轮结束标准：**台账无未修复可见缺陷**，三绿通过，commit。

## 九、工作循环（每轮约 60–90 分钟）

每轮严格走完五步，不许跳：

1. **选题**（≤10 分钟）：从第十节背包按优先级取 1–2 项。TaskCreate 建任务
   标记 in_progress，写一句本轮"完成定义"。
2. **实现**：动手。大改动先在 1–2 个文件里打样验证，再铺开。
   **改完即查**：每落地一批改动，先构建并亲眼查看受影响页面/状态
   （至少桌面 + 390 宽两档），确认无堆叠无异常后才继续下一批——
   不许攒一堆改动最后一起看。
3. **对抗验证**：对本轮改动跑一个小型 Workflow（2–3 个 reviewer 各查一个维度 +
   对 high 发现逐条 verify）。属实立刻修，存疑记入报告。
4. **全量验收**：三绿 + 载荷测量（附录 B 命令）+ **第十一节视觉走查**
   （本轮触碰过的页面全查，其余抽查转场与共享组件）+ 第十二节可访问性抽查。
   任何一项不过 = 本轮未完成。
5. **记录**：CHANGES.md 新开一节（做了什么、为什么、砍了什么）、缺陷台账更新、
   git commit、重打部署包、TaskUpdate 完结。

## 十、任务背包（按优先级取用；每项附完成定义）

### A. 内容创作（授权直接写，本班重头）

- **A1 建站笔记第一篇**（最高优先级）：把 notes 从空态变成一篇真文章
  ——《这艘船是怎么造出来的》：字体母本→数十KB按需子集、真实天文星图、
  轨道进近转场、815KB 图片重编码、2GB VPS 部署纪律。素材全在 CHANGES.md，
  全部真实可验证。实现：notes 页内嵌全文或静态子页
  （app/notes/<slug>/page.tsx，记得更新 sitemap 与测试）。
  完成定义：1500 字级、有小标题有数据的真文章，note-row 真日期 + 可点击入口。
- **A2 世界观档案充实**：worlds.ts 条目与站内真实内容互相映射
  （A1 完成后即是第一条真映射）；消除条目重复。
  完成定义：档案面板每条都对应真实存在的内容或明确设定，无重复。
- **A3 W-00 隐藏世界**：把彩蛋从"彗星雨+toast"升级为真实隐藏档案：
  找到过彩蛋的访客（ship-log.eggFound）在控制台看到第五个暗色入口，
  进入一屏"未命名世界"加密风格档案。
  完成定义：触发→记录→可重访链路完整；未触发者完全看不到；测试补断言。
- **A4 操作说明更新**：InstructionOverlay 是否仍与现状一致（转场已改、
  新增日志与真实星空）；补一张"HUD 读数是真的"卡。
  完成定义：说明与实际行为逐条一致。

### B. 体验打磨

- **B1 移动端专项**：390×844 过全部七页 + 转场 + 控制台 + 说明层 + 日志面板：
  触控目标 ≥44px、safe-area、无横向滚动、转场 origin 正确。修所有发现。
- **B2 键盘航线**：纯键盘走完 首页→简报→EXPLORE→内页→档案→返回：
  焦点可见、顺序合理、无陷阱。修所有发现。
- **B3 404 与边缘态**：404 接入航行日志（"迷航也已记入日志"）；
  /archive/?world=非法值 的表现；JS 禁用时的 noscript 表现。
- **B4 微交互减法**：找出仍在争抢注意力的常驻动画，砍或降频 3–5 处，记录理由。

### C. 工程与质量

- **C1 载荷闸门自动化**：scripts/check-payload.mjs 挂进 npm test：
  首载上限、零音频资产、单图 ≤400KB 断言。
- **C2 单元测试**：sky.ts（附录 D 锚点值）与 ship-log.ts
  （首访/刷新/无痕/损坏数据）的 node:test 断言，挂进 npm test。
- **C3 Lighthouse 式自查**：LCP 资产 fetchpriority/预载、CLS（图片显式尺寸）、
  meta 完整性，修所有发现。

### D. 余量想法（先按第三节"提案后动手"流程草拟，再实现）

- D1 程序化音频（WebAudio，默认关、手势内同步 resume、零音频资产）。
- D2 归航转场变体（从内页返回首页的"进港"，要有归属感差异，不是倒放）。
- D3 控制台世界球体 hover 预览增强（世界色是被允许的分化位）。

## 十一、视觉走查规范（每轮验收的一部分，不是可选项）

### 工具与方法

对**构建产物**走查（本地静态服务指向 out/，不是只看 dev），移动端用视口模拟。
按矩阵截图留档到 `qa/`（gitignore 内）：

- **视口三档**：1440×900 / 768×1024 / 390×844。
- **路由七页**：/、/about/、/projects/、/notes/、/contact/、/archive/、404。
- **交互态**：行星简报开、EXPLORE 转场三相位（截中途帧）、控制台开、说明层开、
  日志折叠/展开/清除确认、1124 toast、boot 首帧与溶解帧；档案页世界切换中途、
  目录弹窗。
- **特殊模式**：reduced-motion 走核心路径；窗口从宽拖窄观察中间宽度断点
 （重点 900–1100px 与 500–760px）。

### 判定标准（任一条即缺陷，记台账）

1. 文字堆叠/重叠：两段文字互相压盖；文字压在图形关键部位。
2. 溢出/截断：内容被裁半、撑破边框、意外横向滚动条。
3. 换行灾难：CJK 窄视口断成一行一两个字；数字/单位拆行。
4. 状态残留：动画停在中间态；弹层关闭遗留遮罩或错位焦点。
5. 闪变：加载/水合瞬间跳位、字体闪换、图片尺寸弹跳。
6. 层级错误：弹层被 HUD 穿透；提示被邻元素盖住。

### 重叠快速筛查脚本（辅助，肉眼复核为准）

```js
(() => {
  const leaves = [...document.querySelectorAll("body *")].filter((el) => {
    if (el.children.length || !el.textContent?.trim()) return false;
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.1) return false;
    const r = el.getBoundingClientRect();
    return r.width > 6 && r.height > 6 && r.bottom > 0 && r.top < innerHeight;
  });
  const hits = [];
  for (let i = 0; i < leaves.length; i++)
    for (let j = i + 1; j < leaves.length; j++) {
      const a = leaves[i].getBoundingClientRect(), b = leaves[j].getBoundingClientRect();
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 8 && y > 8) hits.push([leaves[i], leaves[j]]);
    }
  console.log(`${hits.length} 处疑似文字重叠`, hits);
  return hits;
})();
```

每个配对人工确认：真堆叠就修；刻意层叠设计记"已豁免 + 原因"，防止重复排查。

### 缺陷台账

`qa/DEFECTS.md`（gitignore 内，班末摘要并入交班报告）：
编号 / 发现轮次 / 页面与视口 / 现象截图 / 根因 / 修复 commit / 回归确认。
**台账不清零，不取新任务。**

## 十二、可访问性验收（每轮抽查，第零轮与收尾全查）

- 每个新交互元素四态齐全：hover / active（按压反馈）/ focus-visible / disabled。
- 弹层三件套：焦点陷阱、Escape 只关最上层、关闭后焦点归还触发元素。
- 播报用常驻 live region 改文本（范式见 Provider 的 sr-only status），
  不许让 live region 与内容一起挂载。
- 装饰元素 aria-hidden；真实读数不许 aria-hidden（SkyReadout 的教训）。
- 布局会变的 hover 必须包 `@media (hover: hover)`。
- reduced-motion 下走一遍核心路径：无卡死中间态、无永久闪烁。

## 十三、验证工具箱

- 三绿：`npm run lint` / `npx tsc --noEmit` / `npm run build:static && node --test tests/rendered-html.test.mjs`
- 本地看产物：`npx http-server out -p 8123 --silent`
- 载荷测量（首页首载）：

```bash
node -e "const fs=require('fs');const h=fs.readFileSync('out/index.html','utf8');const r=new Set();for(const m of h.matchAll(/(?:src|href)=\"([^\"]+)\"/g)){const u=m[1];if(u.startsWith('/')&&!u.startsWith('//'))r.add(u.split('?')[0]);}let t=fs.statSync('out/index.html').size;for(const p of r){try{t+=fs.statSync('out'+p).size}catch(e){}}console.log((t/1048576).toFixed(2)+' MB')"
```

- 天文锚点自测：按附录 D 写临时脚本
  `node --experimental-strip-types`（import 用 `file:///D:/myweb2/...` 绝对 URL）。
- 对抗验证：小型 Workflow，reviewer 维度从「正确性 / 视觉与层叠 / 可访问性 /
  性能」中按本轮改动选 2–3 个；high 发现必须逐条 adversarial verify 后才算实锤。

---

# 第四部 · 交付与终止

## 十四、记录与 Git 纪律

- 每轮一个 commit，中文信息，格式：`第N轮：一句话概括`，正文列要点。
- commit 前必须处于三绿 + 视觉走查通过状态——**绿色才有资格进历史**，
  这是 40 分钟回滚规则的前提。
- CHANGES.md 是项目的记忆：每轮新开一节，写"做了什么/为什么/砍了什么"，
  重要数字（载荷、体积）写进去，后人（包括下一个你）全靠它。
- 不改写历史（no amend/rebase），不 push。

## 十五、收尾（最后 30 分钟，必做）

1. 三绿 + 载荷测量最后跑一遍；重打部署包
   `Compress-Archive -Path out\* -DestinationPath nineu-out-nineuu.xyz.zip -Force`。
2. **全站视觉走查完整跑最后一遍**（第十一节全矩阵，不是抽查），台账清零。
3. CHANGES.md 汇总本班总节：各轮做了什么、砍了什么、遗留什么。
4. 写 `SHIFT_REPORT.md`：完成清单 / 未完成及原因 / 缺陷台账摘要（含豁免项）/
   待站主决策事项（含附录 C 的存量 + 本班新增）/ 给下一班的建议，按价值排序。
5. 最后一次 git commit，确认工作区 clean。

## 十六、停止条件与灾难恢复

- 到达时限且收尾完成 → 正常下班。
- 连续两轮对抗验证出现同一类回归 → 停止新增，转入纯修复与收尾。
- 同一处视觉缺陷修复后第二次复发 → 冻结该区域一切新增，先用测试或
  结构性修复钉死，再考虑继续。
- 构建/测试无法恢复三绿超过 40 分钟 → `git reset --hard` 回滚到最后一个
  绿色 commit，只做收尾。
- 发现自己在连续修改同一文件而没有通过任何一次验收 → 停手，重读第三节
  决策框架，换任务或收尾。

---

# 第五部 · 附录

## 附录 A · 术语表

| 术语 | 含义 |
| --- | --- |
| 相位机 | AccessTransitionProvider 的 idle→seal→loading→routing→release 状态机 |
| 轨道进近 / APPROACH | 本站签名转场：锁定→拉近→大气层进入→着陆 |
| 舷窗 porthole | 转场中从点击点撑开的 clip-path 圆窗 |
| mip 阶梯 | 目的地图以 24/96/384px 三档离散解析（arrival.ts） |
| 靠港 | 航行日志术语：访客抵达一个栏目或世界 |
| W-00 | 未命名世界，1124 彩蛋的正典归属 |
| 三绿 | lint + tsc + build&test 全通过 |
| 台账 | qa/DEFECTS.md 缺陷登记 |
| 第九颗像素 | 品牌叙事：离开 3×3 网格进入轨道的那颗像素 |

## 附录 B · 快速命令卡

```bash
npm run dev                 # 开发（自动跑字体子集化）
npm run lint                # ESLint
npx tsc --noEmit            # 类型检查
npm run build:static        # 构建（自动子集化）
node --test tests/rendered-html.test.mjs   # 产物断言（需先构建）
npx http-server out -p 8123 --silent       # 本地看产物
git log --oneline -10       # 最近历史
git reset --hard <hash>     # 灾难回滚（仅回滚到绿色 commit）
```

PowerShell 打包：`Compress-Archive -Path out\* -DestinationPath nineu-out-nineuu.xyz.zip -Force`

## 附录 C · 待站主决策事项（存量，只记录不擅动）

1. **Zpix 字体授权**：上游条款记载不得修改/转换/拆分；当前构建期子集化
   技术上属"拆分"。需站主核对上游最新条款或取得许可；回退方案已写在
   THIRD_PARTY_NOTICES.md。
2. **ICP 与地域**：站内显示 HK/UTC+8 但页脚留有 ICP 位。大陆部署→填真实备案号；
   海外/港→删 ICP 链接。两处：SectionShell 页脚、SpacePortfolio micro-footer。
3. **联系方式**：contact 页邮箱/社交为中性空位，等站主提供。
4. **tmp/imagegen/**：行星图高清源图的磁盘唯一副本，建议站主备份到项目外。

## 附录 D · 天文锚点值（sky.ts 的测试基准，均已独立验证）

| 断言 | 期望值 | 容差 |
| --- | --- | --- |
| julianDay(2000-01-01T12:00Z) | 2451545.0 | 1e-6 |
| GMST(2000-01-01T12:00Z) | 280.46061837° | 1e-4 |
| 夏至正午北回归线太阳高度（2026-06-21T12:00Z, lat 23.44, lon 0） | ≈90°（实测 89.58） | 1.0 |
| 同时刻太阳赤纬 | 23.44° | 0.1 |
| 满月照亮比例（2026-01-03T10:03Z） | 1.0（实测 0.9986） | 0.03 |
| 新月照亮比例（2026-01-18T19:52Z） | 0.0（实测 0.0009） | 0.03 |
| LST(t, 114.17°E) − GMST(t) | 114.17°（mod 360） | 1e-6 |

修改 sky.ts 的任何公式后，这张表必须全绿才允许提交。
