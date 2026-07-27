# nineu

> 想把想法变成现实

nineu 的个人网站。首页是一张原创宇宙星图，四颗内容星球分别进入 ABOUT、PROJECTS、NOTES 和 CONTACT，中央控制台可进入四个主题世界的档案。站点使用真实路由、纯静态导出和移动端纵向回退，不依赖数据库或服务端运行时。

品牌标志「第九颗像素」：3×3 九宫格中的第九颗像素离开格子进入轨道——想法脱离网格、变成现实。这一叙事贯穿 favicon、开机序列与分享封面。项目详情与改动记录见 [CHANGES.md](./CHANGES.md)；自主维护流程见 [AUTOPILOT.md](./AUTOPILOT.md)。

三件让这个站与众不同的事：

- **真实的天空**——星图按访客所在时区的真实地方恒星时旋转，星空亮度由当地太阳高度角决定，HUD 显示真实月相。仪表上没有一个编造的数字。
- **轨道进近转场**——页面跳转是一次降落：锁定你点击的行星 → 拉近 → 舷窗撑开 → 目的地照片以 24/96/384px 三级贴图分级解析出来，终点正是目的页自己的主视觉。
- **航行日志**——站点记得你来过几次、去过哪些坐标，全部只写在你自己的浏览器里，可随时一键清除。

## 页面

| 路由 | 内容 |
| --- | --- |
| `/` | 宇宙星图导航（拖拽视野、行星简报、世界控制台） |
| `/about/` | 个人介绍、履历、技术栈 |
| `/projects/` | 项目作品、截图、演示与源码 |
| `/notes/` | 博客、技术笔记、随笔 |
| `/contact/` | 邮箱、社交账号、联系方式 |
| `/archive/` | 四个主题世界的档案（横向滚轮 / 拖拽切换） |
| 404 | SIGNAL LOST 深空漂流页 |

当前个人经历、项目、文章和邮箱均使用明确的占位内容，GitHub 已接入 [Nineu1124](https://github.com/Nineu1124)。

## 技术栈

- Next.js 16 / React 19 / TypeScript
- 静态导出：`output: "export"`——产物是纯静态文件，服务器只跑 Nginx
- zpix 像素字体构建期自动子集化（819KB → 约 24KB）
- 零依赖天文计算（`app/_lib/sky.ts`：儒略日 / 恒星时 / 太阳高度角 / 月相）
- Canvas 2D 程序化星尘、彗星与进近星流
- 本地航行日志（`app/_lib/ship-log.ts`，localStorage，不上传）
- Pointer Events 桌面拖拽 + 待机自动漂移
- 动效 token 体系（4 条语义曲线 + 5 档时长）
- 响应式移动端内容节点
- `prefers-reduced-motion` 全局守卫 + 逐组件降级
- Ubuntu 24.04 + Nginx 静态部署
- 首页藏有一个彩蛋（提示：飞船代号）

## 本地开发

要求 Node.js 22.13 或更新版本。

```bash
npm ci
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 检查与构建

```bash
npm run lint
npm test
npm run build:static
```

- `npm run build:static`：生成用于 Nginx 的 `out/`。
- `npm test`：静态导出后验证六个页面、品牌文案、公共链接和分享资源。

`dev` / `build:static` 都会先运行 `scripts/subset-font.mjs`：扫描 `app/` 源码实际用字，从母本 `assets/zpix.woff2` 生成约 24KB 的子集写入 `public/fonts/zpix.woff2`（该文件已被 gitignore，属于构建产物）。新增文案中的新汉字会在下次构建自动进入子集，无需手动处理。

生产构建前复制环境变量示例，并填写真实域名：

```powershell
Copy-Item .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## 修改内容

- 首页星球与文案：`app/_components/SpacePortfolio.tsx`
- 内页共用框架与着陆日志：`app/_components/SectionShell.tsx`
- 四个世界的档案数据：`app/_components/worlds.ts`
- 世界控制台：`app/_components/WorldConsole.tsx`
- 轨道进近转场：`app/_components/ApproachTransition.tsx`、`app/styles/approach.css`、
  相位机 `app/_components/AccessTransitionProvider.tsx`、到达图映射 `app/_lib/arrival.ts`
- 真实天空：`app/_lib/sky.ts`（数学）、`app/_components/SkyReadout.tsx`（HUD 读数）
- 航行日志：`app/_lib/ship-log.ts`（存储）、`ShipLog.tsx`（读出）、`ShipLogMark.tsx`（打点）
- 开机序列：`app/_components/BootSequence.tsx`
- 操作说明层：`app/_components/InstructionOverlay.tsx`
- 404 页：`app/not-found.tsx`
- ABOUT / PROJECTS / NOTES / CONTACT：`app/<栏目>/page.tsx`
- 色板、排版与动效 token：`app/styles/base.css`
- 首页、星球、内页、特效与响应式样式：`app/styles/`
- 品牌标志：`app/_components/LogoMark.tsx`、`public/logo-mark.svg`、`public/logo-lockup.svg`
- 分享图：`public/og.png`（1200×630）
- 网站图标：`public/favicon.svg`、`public/apple-touch-icon.png`
- 字体母本：`assets/zpix.woff2`（子集生成脚本 `scripts/subset-font.mjs`）

## 部署

完整的 Ubuntu/Nginx、HTTPS、防火墙、Swap、原子发布和回滚说明见 [DEPLOY.md](./DEPLOY.md)。可直接使用的 Nginx 模板位于 [deploy/nginx.conf](./deploy/nginx.conf)。

### 宝塔面板快速部署

本项目是纯静态站，宝塔上不需要 Node.js、PM2 或数据库。先在本地执行
`npm run build:static`，再把 `out/` 目录内的全部文件上传到宝塔网站根目录
（例如 `/www/wwwroot/nineu-out-nineuu.xyz`）。在“网站 → 设置 → 伪静态”中粘贴
`deploy/nginx.conf` 的站点配置并替换域名，或直接使用宝塔的 Nginx 静态站点默认配置。
随后在“SSL”申请证书并开启“强制 HTTPS”。每次更新只需重新构建并覆盖网站根目录，
不要上传源码、`node_modules`、`.env` 或 `.git`。

仓库根目录的 `nineu-out-nineuu.xyz.zip` 是可直接上传解压的静态发布包；压缩包内
只有 `out/` 的网站文件，解压后将其内容（不是外层文件夹本身）放入网站根目录。

正式上线前请替换：

1. `.env.local` 中的生产域名。
2. 首页与内页页脚中的 ICP 备案号占位。
3. ABOUT、PROJECTS、NOTES 和 CONTACT 的个人占位内容。
