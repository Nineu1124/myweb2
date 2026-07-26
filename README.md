# nineu

> 想把想法变成现实

nineu 的个人网站。首页是一张原创宇宙星图，四颗内容星球分别进入 ABOUT、PROJECTS、NOTES 和 CONTACT。站点使用真实路由、纯静态导出和移动端纵向回退，不依赖数据库或服务端运行时。

## 页面

| 路由 | 内容 |
| --- | --- |
| `/` | 宇宙星图导航 |
| `/about/` | 个人介绍、履历、技术栈 |
| `/projects/` | 项目作品、截图、演示与源码 |
| `/notes/` | 博客、技术笔记、随笔 |
| `/contact/` | 邮箱、社交账号、联系方式 |

当前个人经历、项目、文章和邮箱均使用明确的占位内容，GitHub 已接入 [Nineu1124](https://github.com/Nineu1124)。

## 技术栈

- Next.js 16 / React 19 / TypeScript
- 静态导出：`output: "export"`
- CSS 渐变与原创星球视觉
- Canvas 2D 程序化星尘
- Pointer Events 桌面拖拽
- 响应式移动端内容节点
- `prefers-reduced-motion` 低动效支持
- Ubuntu 24.04 + Nginx 静态部署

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

- `npm run build`：验证 Vinext/Vite 兼容构建。
- `npm run build:static`：生成用于 Nginx 的 `out/`。
- `npm test`：静态导出后验证五个页面、品牌文案、公共链接和分享资源。

生产构建前复制环境变量示例，并填写真实域名：

```powershell
Copy-Item .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## 修改内容

- 首页星球与文案：`app/_components/SpacePortfolio.tsx`
- 内页共用框架：`app/_components/SectionShell.tsx`
- ABOUT：`app/about/page.tsx`
- PROJECTS：`app/projects/page.tsx`
- NOTES：`app/notes/page.tsx`
- CONTACT：`app/contact/page.tsx`
- 色板和排版：`app/styles/base.css`
- 首页、星球、内页与响应式样式：`app/styles/`
- 分享图：`public/og.png`
- 网站图标：`public/favicon.svg`

## 部署

完整的 Ubuntu/Nginx、HTTPS、防火墙、Swap、原子发布和回滚说明见 [DEPLOY.md](./DEPLOY.md)。可直接使用的 Nginx 模板位于 [deploy/nginx.conf](./deploy/nginx.conf)。

正式上线前请替换：

1. `.env.local` 中的生产域名。
2. 首页与内页页脚中的 ICP 备案号占位。
3. ABOUT、PROJECTS、NOTES 和 CONTACT 的个人占位内容。
