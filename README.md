# nineu · 第九格放映室

> IDEAS IN MOTION

个人网站的入口是一张可操作的像素电影海报。卡带、黑猫、书本和信封分别通往作品集、关于我、笔记和联系页。勾选「显示作者批注」能看到幕后手记。想多留一会儿，就点「拼胶片」看看那截没接好的胶片。

所有公开内容都能用真实链接直接打开。由 Next.js 16、React 19 和 TypeScript 构建，静态导出到 `out/`。线上无需数据库、Node.js 服务或登录。改版详情见[交付说明](docs/ninth-pixel/RELEASE.md)。

## 页面

| 地址 | 内容 |
| --- | --- |
| `/` | 片头、像素菜单、批注开关和操作说明 |
| `/projects/` | 六张原创像素卡带、两笔开源贡献和叙事原型 |
| `/projects/tsukiori/` | 本地多助手工作台、提交中断模拟、桌面截图 |
| `/projects/white-sail-bay/` | 港口解谜、配重示意、实机截图和试玩 |
| `/projects/lodestar/` | 六款整合包实测版本对照 |
| `/projects/abyss/` | 小钉游戏模块《深渊远征》的时间锚演示 |
| `/projects/ninth-pixel/` | 片名、票根和午夜场 |
| `/projects/echoes/` | 《回响纪念碑》的记忆、主线与思绪 |
| `/projects/talking-bot/` | 小钉如何接收消息、发现插件和运行游戏 |
| `/about/` | 八件可点的像素物品、可玩的《零点来电》、自我介绍和正在做的事 |
| `/notes/` | 放映室制作手记 |
| `/notes/the-ninth-pixel/` | 《第九颗像素逃到哪里去了》 |
| `/contact/` | GitHub 主页、公开 Issue 和代码仓库 |
| `/archive/` | 剪辑台、票根、线索与进度管理 |
| `/archive/after-hours/` | 集齐三张票根后开放的五帧短片 |
| `/404.html` | 页面丢失时返回主页或作品集 |

打开首页左上角的磁带可以切换声音、换曲、调音量，或把天色固定为清晨、白天、黄昏、夜晚。首次访问默认开启音乐和音效，音量为 45%。若浏览器限制自动播放，第一次点击或按键后开始播放。网站会记住手动选择的声音模式。天色跟随访客的本地时间。点电线杆上的猫能和它交朋友。

首页左下角的「怎么玩」可以暂停当前标签页的待机动画。系统开启「减少动态」后，夜景、道具和放映机都会保持静止。键盘、菜单和票根照常使用。

内页导航沿用首页顺序，下划线标出当前栏目。从房间里的电脑或书架去看作品和手记后，浏览器后退会重新打开原来的物品。房间链接可以直接收藏，例如 `/about/?room=desk-talking-bot#room` 和 `/about/?room=game#room`。打开物品记一步历史，切换电脑项目或相片只替换当前记录。直接打开链接时可以用 Esc 回到房间。

作品、个人介绍和手记结尾有可以点击的像素插画。手记末尾的入口会根据票根进度指向剪辑台、票根夹或午夜场。重新打开剪辑台时，第三张票根代表胶片已经接好。选「重新剪辑」可以再玩一遍，原来的票仍然有效。

房间里的日历会标出有记录的日子。选中日期后可以收藏链接，例如 `/about/?room=calendar-2026-07-27#room`。放映室、叙事原型和小钉 AI 各有三个镜头，点按钮或用左右键切换。看完后回「关于我」，展开「房间里的变化」就能找到新摆件和相片。相片可以挂到墙上或保存为 PNG。

## 本地开发

使用 Node.js 22.13 或更高版本。

```powershell
npm ci
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。域名默认为 `https://nineuu.xyz`。要换域名，请在 `.env.local` 设置 `NEXT_PUBLIC_SITE_URL` 并同步检查 `public/sitemap.xml`、`public/robots.txt` 和作品链接。

## 质量检查

```powershell
npx playwright install chromium firefox webkit
$env:PLAYWRIGHT_WEB_SERVER_COMMAND = "node tests/e2e/static-server.mjs"
npm run verify
npm run test:cross
```

测试静态导出时先释放 3000 端口，避免 Playwright 复用开发服务器。`verify` 执行生产依赖审计、ESLint、类型检查、静态构建、Node 测试、体积检查和 Chromium 回归。`test:cross` 额外覆盖 Firefox 和移动视口 WebKit。更多选项见[浏览器测试说明](tests/e2e/README.md)。

## 维护

- `app/_components/SpacePortfolio.tsx` 管理菜单、键盘和片头互动。
- `app/_lib/pixels.ts` 绘制片名、月亮和背景。`app/_lib/section-icon.ts` 绘制栏目图标和互动帧。修改 `app/_lib/cat.ts` 中的小猫像素图后，用 `node scripts/render-icon.mjs` 重新生成标签页和触屏图标。`node scripts/render-cover.mjs` 会一并生成图标和分享封面。
- `app/_components/Emblem.tsx` 保存六个道具的点阵和对白，`app/_lib/projects.ts` 保存作品目录与相片编号。详情文案和链接放在 `app/_lib/cases.ts`，卡带画面由 `app/_lib/label-art.ts` 绘制。
- `app/_components/Projection.tsx` 管理批注、对话框和浏览器历史。
- `app/_lib/film-frame.ts` 绘制胶片，`CuttingRoom.tsx` 与 `Midnight.tsx` 使用同一套画面坐标。
- `app/_lib/tickets.ts` 负责收集与对齐规则。`app/_components/Tickets.tsx` 负责本机存储和跨标签同步。
- `app/_lib/motion.ts` 控制分帧绘制、流星和触控反馈，`app/styles/motion.css` 控制面板和菜单。首页与内页的转场共用 `app/_lib/play-cut.ts`，分别在 `cat-cut.ts` 和 `section-cut.ts` 绘制。
- `app/_lib/night.ts` 单独绘制夜景的动态层。`app/_lib/ambient.ts` 管理可见范围、待机帧率和暂停偏好。
- `app/_lib/room.ts`、`art.ts` 逐像素绘制房间、相片与黑猫。`app/_components/Room.tsx` 共用绘图坐标定位八个交互区。
- `app/_lib/light.ts` 划分时段。`app/_lib/score.ts` 用 Web Audio 合成三首曲子和短音效。`app/_components/World.tsx` 管理偏好及页面切换。
- `app/_lib/studies.ts` 和 `showcase.ts` 提供作品说明与逐帧画面。`app/_lib/history.ts` 保存有出处的建站记录。
- `app/_lib/memories.ts` 从本机存档计算纪念物。相片编号固定。`souvenirs.ts` 绘制摆件和关灯放映，`prints.ts` 导出相片和散场纪念票。
- `app/_lib/cartridge.ts` 保存线路、地图及结局规则。`app/_components/Cartridge.tsx` 处理存档、输入和画面。
- `app/styles/` 存放放映室、栏目、剪辑台和小屏幕样式。
- 启动和构建时，`scripts/prepare-font.mjs` 原样复制完整的 `assets/zpix.woff2` 到发布目录。详见[字体说明](THIRD_PARTY_NOTICES.md)。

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

本次交付的 `nineu-cinema-site.zip` 是可直接上传解压的静态发布包；压缩包内
只有 `out/` 的网站文件，解压后将其内容（不是外层文件夹本身）放入网站根目录。

正式上线前请替换：

1. `.env.local` 中的生产域名。
2. 首页底部的备案号沿用 `nineuu.xyz` 线上版本，维护位置为 `app/_components/Print.tsx`。更换域名时请一并核对。
