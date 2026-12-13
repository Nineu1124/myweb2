# nineu 部署手册

本项目是 Next.js 纯静态导出站。生产服务器只运行 Nginx，不需要 Node.js、PM2、Docker、数据库或 Strapi。对 2 vCPU、2 GiB 内存、40 GiB 云盘、200 Mbps 带宽的 Ubuntu 24.04 轻量服务器，这是最稳妥也最省资源的部署方式。

## 架构

```text
本地开发 / 构建
  npm ci
  npm run build:static
        ↓
      out/
        ↓ 上传
/var/www/nineu/releases/<时间戳>/
        ↓ 原子软链接
/var/www/nineu/current
        ↓
      Nginx
        ↓
   HTTPS + 域名
```

静态站常驻内存主要来自 Nginx，通常远低于 100 MiB。2 GiB 内存足够，200 Mbps 带宽也足够个人站使用。

**发布预算**（准确体积随文案与构建变化，每次发布前用第七节的命令复核）：

| 指标 | 约束 / 获取方式 |
| --- | --- |
| `out/` 总体积 | 以当前 `out/` 目录统计为准 |
| 首页首次访问传输量（未压缩） | 必须通过 1.6 MiB 构建门禁 |
| 单张图片 | 不得超过 400 KiB |
| Nginx 常驻内存 | < 100 MiB |
| 磁盘占用（保留 5 个版本 + 日志） | < 1 GiB，远低于 40 GiB |

场景绘制、动效、剪辑和票根管理都在浏览器内完成。服务器负责提供静态文件。

## 一、本地构建

首次部署先复制环境变量示例，并把域名改成真实的 HTTPS 地址；这会生成正确的分享链接元数据：

```powershell
Copy-Item .env.example .env.local
# 编辑 .env.local 中的 NEXT_PUBLIC_SITE_URL
```

Windows PowerShell：

```powershell
npm ci
npm run lint
npm run build:static
```

构建成功后，部署目录是项目根目录下的 `out`。至少确认这些文件存在：

```text
out/index.html
out/about/index.html
out/projects/index.html
out/notes/index.html
out/contact/index.html
out/archive/index.html
out/archive/after-hours/index.html
out/notes/the-ninth-pixel/index.html
out/404.html
out/og.png
out/robots.txt
out/sitemap.xml
out/fonts/zpix.woff2
```

不要把源码、`node_modules`、`.env` 或 `.git` 上传到网站目录，只上传 `out/` 内的文件。

## 二、服务器首次初始化

以下命令在 Ubuntu 24.04 上执行。先把 `deploy` 替换为你实际使用的 SSH 用户。

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx ufw
sudo install -d -o deploy -g www-data -m 2755 /var/www/nineu
sudo install -d -o deploy -g www-data -m 2755 /var/www/nineu/releases
```

云厂商安全组仅开放：

- TCP 80
- TCP 443
- TCP 22，最好只允许你的固定 IP

启用 UFW 前，先确认当前 SSH 端口已经放行，以免把自己锁在服务器外：

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status verbose
```

如果 SSH 不是 22 端口，请先放行实际端口，再启用 UFW。

## 三、上传一个新版本

在服务器上创建版本目录，例如：

```bash
RELEASE=20260726T120000Z
mkdir -p "/var/www/nineu/releases/$RELEASE"
```

从本地上传 `out/`。可以使用 WinSCP/SFTP，也可以在 WSL、Git Bash 或 CI 中使用 rsync：

```bash
rsync -az --delete --chmod=D755,F644 out/ deploy@YOUR_SERVER_IP:/var/www/nineu/releases/20260726T120000Z/
```

`--chmod=D755,F644` 确保从 Windows（WSL/Git Bash）上传时权限位可控，避免出现 www-data 读不到（600）或权限过宽（777）的文件。

上传后在服务器检查并原子切换：

```bash
BASE=/var/www/nineu
RELEASE=20260726T120000Z
TARGET="$BASE/releases/$RELEASE"

test -s "$TARGET/index.html"
ln -sfn "$TARGET" "$BASE/.current-$RELEASE"
mv -Tf "$BASE/.current-$RELEASE" "$BASE/current"
```

`ln -sfn` 在上次发布中断残留同名临时链接时也能继续，不会报错中断。

`current` 与 `releases` 必须在同一文件系统上。不要直接覆盖正在提供服务的目录。

## 四、域名与 HTTPS

1. 把域名 A 记录指向服务器公网 IPv4。
2. 没有正确配置 IPv6 时，不要添加 AAAA 记录。
3. 先用一个最小的 HTTP Nginx 配置启动站点。
4. 申请证书：

```bash
sudo certbot --nginx -d YOUR_DOMAIN -d www.YOUR_DOMAIN
```

没有 `www` 解析时，证书命令也不要带 `www`。

证书成功后：

1. 把项目里的 `deploy/nginx.conf` 上传到 `/etc/nginx/sites-available/nineu`。
2. 将其中所有 `YOUR_DOMAIN` 替换为真实域名。
3. 启用配置并验证：

```bash
sudo ln -s /etc/nginx/sites-available/nineu /etc/nginx/sites-enabled/nineu
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl status certbot.timer
sudo certbot renew --dry-run
```

如果默认站点仍启用并与域名冲突，再移除 `/etc/nginx/sites-enabled/default` 的软链接。只有在 HTTPS 和自动续期验证成功后，才取消 Nginx 配置里 HSTS 那一行的注释。

### 4.1 宝塔面板 + Cloudflare

宝塔会自行生成完整的 Nginx `server {}`。因此：

- **不要**把本仓库的 `deploy/nginx.conf` 整份粘贴进“伪静态”；该文件属于自行维护
  `/etc/nginx/sites-available/` 的完整模板，根目录和证书路径也不是宝塔路径。
- 在宝塔创建“纯静态”站点，把 `out/` 内的文件直接放进网站根目录，确保
  `/www/wwwroot/你的域名/index.html` 存在。
- 默认配置若不能打开 `/about/` 等目录路由，只在“伪静态”填写以下站内规则：

```nginx
location / {
    try_files $uri $uri/ $uri.html =404;
}

error_page 404 /404.html;
location = /404.html {
    internal;
}
```

Cloudflare 与源站证书建议按以下顺序配置：

1. DNS 添加裸域名 A 记录指向服务器 IPv4，`www` 使用 CNAME 指向裸域名；申请源站证书前暂设为灰云“仅 DNS”。
2. 宝塔站点同时绑定两个域名，云安全组与宝塔防火墙放行 TCP 80/443；先验证 `http://域名/` 能返回首页。
3. 在宝塔申请 Let’s Encrypt。HTTP 文件验证不依赖 Cloudflare API，通常最稳；若选择 DNS 验证，必须使用宝塔当前插件明确支持的凭据类型，API Token 与 Global API Key 不可混填。
4. 证书签发后启用站点 SSL，再开启“强制 HTTPS”。
5. Cloudflare 的 SSL/TLS 模式设为“完全（严格）”，随后再启用橙云代理。正式站不要使用“灵活”，否则源站强制 HTTPS 时可能产生重定向循环。

Cloudflare **521** 表示代理节点连不上源站，应检查 Nginx 状态、80/443 监听、云安全组和
防火墙；它不是 DNS API 邮箱或密钥校验失败。宝塔管理端口不应向全网开放，建议只允许
自己的固定 IP，并妥善保存 API 凭据。

## 五、2 GiB Swap（建议）

Swap 只用于应对偶发内存峰值，不代替真实内存。先检查：

```bash
swapon --show
free -h
```

仅在没有现有 swap 且 `/swapfile` 不存在时执行：

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-nineu-swap.conf
sudo sysctl --system
swapon --show
```

## 六、更新与回滚

发布更新时重复“本地构建 → 上传新 release → 切换 current”。建议保留最近 5 个版本。

回滚示例：

```bash
BASE=/var/www/nineu
OLD_RELEASE=20260725T090000Z

test -s "$BASE/releases/$OLD_RELEASE/index.html"
ln -sfn "$BASE/releases/$OLD_RELEASE" "$BASE/.rollback-$OLD_RELEASE"
mv -Tf "$BASE/.rollback-$OLD_RELEASE" "$BASE/current"
sudo nginx -t
sudo systemctl reload nginx
```

清理旧版本前，先用 `realpath /var/www/nineu/current` 确认当前版本，永远不要删除它；删除目标必须验证位于 `/var/www/nineu/releases/` 下。只保留最近 5 个版本的安全清理命令：

```bash
cd /var/www/nineu/releases && ls -1t | tail -n +6 | grep -vx "$(basename "$(realpath ../current)")" | xargs -r rm -rf --
```

## 七、上线验收

### 7.1 本地预检（上传之前做，最便宜的一道关）

```bash
npm run lint
npx tsc --noEmit
npm run build:static && node --test tests/rendered-html.test.mjs
```

三条全绿后测量首载体积（与第一节的容量表核对，异常增长说明混入了未压缩资产）：

```bash
node -e "const fs=require('fs');const h=fs.readFileSync('out/index.html','utf8');const r=new Set();for(const m of h.matchAll(/(?:src|href)=\"([^\"]+)\"/g)){const u=m[1];if(u.startsWith('/')&&!u.startsWith('//'))r.add(u.split('?')[0]);}let t=fs.statSync('out/index.html').size;for(const p of r){try{t+=fs.statSync('out'+p).size}catch(e){}}console.log((t/1048576).toFixed(2)+' MB')"
```

再起本地静态服务，按真实产物走一遍（不是看 dev）：

```bash
npx http-server out -p 8123 --silent
```

检查首页四项导航、作者批注、剪辑台对齐和票根保存。检查 404 响应及 1440、768、390 像素宽度下的文字与按钮。完整测试方法见 [浏览器检查](./tests/e2e/README.md)。

### 7.2 服务器验收

```bash
sudo nginx -t
curl -I https://YOUR_DOMAIN/
curl -I https://YOUR_DOMAIN/about/
curl -I https://YOUR_DOMAIN/projects/
curl -I https://YOUR_DOMAIN/archive/
curl -I https://YOUR_DOMAIN/does-not-exist
free -h
df -h
```

预期：

- 首页、四个栏目和档案控制台返回 200。
- HTTP 自动跳转 HTTPS。
- 不存在的 URL 返回 404，而不是伪装成首页 200。
- `/_next/static/` 资源有长期缓存。
- HTML 每次重新验证。
- 证书续期测试通过。
- 生产服务器没有 Node、数据库与构建进程常驻。

## 八、备案与页脚

如域名已经完成备案，可把真实备案号写入站点页脚，并链接至工信部备案管理系统；
尚未获批时不要填写虚构号码。若服务器在中国大陆，还需按云厂商要求完成公安联网备案
或其他当地要求。

## 九、可选性能调优

以下都不是上线必需，站点变慢或流量上涨时再做。

在 `/etc/nginx/nginx.conf` 的 `events`/`http` 块中：

```nginx
events {
    worker_connections 2048;   # Ubuntu 默认 768，静态站可放宽
}

http {
    open_file_cache max=2000 inactive=30s;
    open_file_cache_valid 60s;
}
```

想进一步压缩文本资源，可安装 Brotli 模块（比 gzip 再省 15-20%）：

```bash
sudo apt install -y libnginx-mod-http-brotli-filter libnginx-mod-http-brotli-static
```

然后在站点配置中加 `brotli on; brotli_comp_level 5; brotli_static on;`，`brotli_types` 与 `gzip_types` 保持一致。

防止单个 IP 拖满 200 Mbps 带宽，可在 `http` 块加 `limit_conn_zone $binary_remote_addr zone=perip:10m;`，站点 `server` 块加 `limit_conn perip 30;`。
