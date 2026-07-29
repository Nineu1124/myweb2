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
| `/contact/` | GitHub、公开议题与协作入口 |
| `/archive/` | 四个主题世界的档案（横向滚轮 / 拖拽切换） |
| 404 | SIGNAL LOST 深空漂流页 |

站内内容已按公开可核验的信息整理：ABOUT 说明作品与构建方法，PROJECTS
收录公开仓库和在线演示，NOTES 提供完整技术长文，CONTACT 指向
[Nineu1124](https://github.com/Nineu1124) 的公开协作入口。没有伪造履历、虚构指标或
无法使用的联系按钮。

## 技术栈

- Next.js 16 / React 19 / TypeScript
- 静态导出：`output: "export"`——产物是纯静态文件，服务器只跑 Nginx
- zpix 像素字体构建期自动子集化（不足 1MB 的母本 → 按当前文案生成的数十 KB 子集）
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
npm run audit:prod
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run verify
```

- `npm run build:static`：生成用于 Nginx 的 `out/`。
- `npm test`：静态导出后验证全部公开路由、品牌文案、公共链接和分享资源。
- `npm run test:e2e`：用 Chromium 在桌面、平板和手机视口验证路由、布局与弹窗焦点。
- `npm run audit:prod`：审计实际部署涉及的生产依赖。
- `npm run verify`：依次执行生产审计、lint、类型检查、静态构建、Node 测试、
  载荷闸门和 Playwright 回归。

`dev` / `build:static` 都会先运行 `scripts/subset-font.mjs`：扫描 `app/` 源码实际用字，从母本 `assets/zpix.woff2` 生成数十 KB 的按需子集写入 `public/fonts/zpix.woff2`（该文件已被 gitignore，属于构建产物）。准确大小以每次构建脚本的输出为准；新增文案中的新汉字会在下次构建自动进入子集，无需手动处理。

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
（例如 `/www/wwwroot/nineuu.xyz`），并确认 `index.html` 就在该目录下。

**不要把 `deploy/nginx.conf` 整份粘贴进宝塔“伪静态”。** 那是给自行维护
`/etc/nginx/sites-available/` 的完整 `server {}` 模板，包含独立证书路径和
`/var/www/nineu/current` 根目录；放进伪静态会让 Nginx 配置校验失败。宝塔默认静态
站点通常已经能处理这些目录路由；若 `/about/` 等页面返回 404，只在“伪静态”填入：

```nginx
location / {
    try_files $uri $uri/ $uri.html =404;
}

error_page 404 /404.html;
location = /404.html {
    internal;
}
```

使用 Cloudflare 时按以下顺序上线，能避开证书验证、重定向循环和 521：

1. Cloudflare DNS 添加 `@ → 服务器 IPv4`，`www → nineuu.xyz`；首次申请证书时先设为灰云“仅 DNS”。
2. 宝塔绑定裸域名与 `www`，在云安全组和宝塔防火墙放行 TCP 80/443，并确认 HTTP 能打开。
3. 在宝塔“SSL”申请 Let’s Encrypt；HTTP 文件验证最省事。成功后开启站点 SSL，再按需开启“强制 HTTPS”。
4. Cloudflare “SSL/TLS → 概述”设为“完全（严格）”，最后把 DNS 改回橙云代理。生产环境不要使用“灵活”，源站强制 HTTPS 时它可能造成循环。
5. 若出现 Cloudflare 521，检查 Nginx 是否运行、80/443 是否监听及防火墙是否拦截；521 与 Cloudflare DNS API 密钥是否正确无关。

每次更新只需重新构建并覆盖网站根目录，不要上传源码、`node_modules`、`.env` 或 `.git`。

仓库根目录的 `nineu-out-nineuu.xyz.zip` 是可直接上传解压的静态发布包；压缩包内
只有 `out/` 的网站文件，解压后将其内容（不是外层文件夹本身）放入网站根目录。

正式上线前请替换：

1. `.env.local` 中的生产域名。
2. 如需展示具体备案号，将页脚当前的工信部备案入口改为你的真实备案号；不要填写
   尚未获批的号码。
