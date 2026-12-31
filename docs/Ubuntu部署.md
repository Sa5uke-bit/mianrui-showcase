# 冕锐科技产品展示 · Ubuntu 预览

这是静态网站。Vue 3、TypeScript、GSAP 和 Three.js 负责页面、动画与三维交互，Vite 负责构建。镜头脚本和素材随仓库提供。运行时只需静态文件服务，无需应用后端、数据库或模型密钥。页面内的钢灵回答与业务数据来自事先整理的演练素材，不能用宣传页验证生产系统的实际执行过程。

## 现有云主机的本机和公网预览

2026-12-31 北京时间 12:22，原公网链接和本机预览更新到 `mianrui-showcase/sasuke` 的 `1c6ed9f`。原 `main` 工作区仍在 `~/mianrui-showcase`，上一版 `dad7591` 可通过 previous 回退。新版源码使用独立 Git 工作区 `~/mianrui-showcase-preview`。本机入口监听 `127.0.0.1:8088`。由已有 systemd 管理的 Nginx 提供静态文件。现场配置 `/etc/nginx/conf.d/mianrui-showcase.conf` 使用 `listen 127.0.0.1:8088;`。**不要用仓库中监听所有网卡的示例覆盖此配置。** 公网 IP 随机路径预览已恢复。

2026-12-31 北京时间 02:02 曾关闭公网入口，10:09 按用户要求恢复独立配置 `/etc/nginx/conf.d/mianrui-showcase-ip.conf`。Nginx 在 80 端口按公网 IP 和原随机路径提供静态文件，原二维码可继续使用。直接访问 IP 根路径返回 404。该 HTTP 链接没有登录验证，获得完整地址即可访问，请限定内部分享范围。完整地址与二维码不入库。

服务器已有 GitHub SSH 身份可读取本仓库。沿用部署用户登录并在服务器检查现状即可，无需重新克隆、安装或新增密钥。

```bash
cd "$HOME/mianrui-showcase-preview"
git status -sb
git rev-parse HEAD
readlink /var/www/mianrui-showcase/current
ss -lnt 'sport = :8088'
curl -fsSI http://127.0.0.1:8088/
```

当前云主机的公网与本机入口共用 current。再次发布前先核对要部署的分支和远端提交。以下命令从个人分支更新两个入口，构建结束后仅 Nginx 提供网页。原目录从 main 更新，未合并时可能切回旧版。

```bash
cd "$HOME/mianrui-showcase-preview" &&
. "$HOME/.nvm/nvm.sh" &&
nvm use 26.15.0 &&
RAYON_NUM_THREADS=1 npm_config_maxsockets=6 systemd-run --user --scope --quiet -p MemoryMax=384M -p CPUQuota=70% nice -n 12 bash scripts/update.sh
```

## 其他环境首次部署前先确定谁能访问

GitHub 私有仓库只控制源码读取权限。Nginx 示例不含登录功能。内部试看时先把端口限制在公司出口 IP、VPN 或指定测试来源，确认人员范围再开放。手机用移动数据时可能不在允许范围内。公网 IP 的 HTTP 地址不提供传输加密，敏感内容宜走受控内网或 VPN。对外发布前另核对客户素材授权、业务数据及服务器所在地区的接入要求。

下文以普通部署用户、独立站点目录、空闲 TCP 8088 端口为例。请先核实服务器现有站点、端口和权限。已安装的 Nginx 若由面板维护，应在原有管理方式下新增独立站点。不要覆盖已有配置。

## 首次准备

1. 核对系统和依赖。本地验证组合为 Ubuntu 24.04 x86_64、Node.js 26.8.2、npm 11.19.1、Git、Bash、flock 和 Nginx。使用可访问 GitHub 和 npm 的普通用户。Node.js 只用于构建，脚本需要安装开发依赖。
2. 为服务器准备本仓库的只读访问权限。可使用专用 [GitHub Deploy Key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys#deploy-keys)，只将公钥添加到仓库 Settings → Deploy keys，保持写权限关闭。私钥留在服务器。下方克隆命令假设服务器已配置 GitHub SSH 身份。
3. 在服务器核对版本、站点和端口。确认以下路径没有其他用途，再执行首次安装。

```bash
node -v && npm -v && git --version && nginx -v
command -v flock
sudo ss -ltnp 'sport = :8088'
sudo nginx -t
```

```bash
cd "$HOME"
git clone --branch main git@github.com:Sa5uke-bit/mianrui-showcase.git
cd mianrui-showcase
sudo install -d -m 0755 -o "$(id -un)" -g "$(id -gn)" /var/www/mianrui-showcase
bash scripts/update.sh
```

脚本默认发布当前分支。正式预览建议跟踪 main。需要单独试用已推送的个人分支时，可在独立测试目录克隆 mianrui-showcase/sasuke。两条分支各自更新，个人分支推送不会自动更新 main。

## 配置 Nginx 与 IP 入口

示例按 Ubuntu 的常规 Nginx 布局编写。确认 /etc/nginx/nginx.conf 已包含 conf.d/*.conf，且目标名称尚未使用。站点根目录仅指向 /var/www/mianrui-showcase/current，不能指向源码目录。

```bash
sudo install -m 0644 deploy/mianrui-showcase.conf /etc/nginx/conf.d/mianrui-showcase.conf
sudo nginx -t && sudo systemctl reload nginx
curl -fsSI http://127.0.0.1:8088/
curl -fsSI -H 'Range: bytes=0-1023' http://127.0.0.1:8088/media/rail.mp4
```

首页应返回 200，视频分段读取应返回 206。确认云安全组和主机防火墙的来源限制后，用手机访问 `http://服务器IP:8088/`。端口冲突时同步修改独立站点、访问策略和检查地址。服务器不使用开发预览进程。

## 日常更新

当前云主机按上方限额命令更新。其他跟踪 main 的环境使用以下命令。无需常驻 Node.js 或保持 SSH 连接。

```bash
cd "$HOME/mianrui-showcase" && bash scripts/update.sh
```

脚本检查工作区，执行 `git pull --ff-only`、`npm ci` 和 `npm run build`。校验后将 index.html、config.js、assets 和 media 写入独立版本目录，最后原子切换 current。更新网页通常无需重启 Nginx。改动 Nginx 模板时需单独复核并应用。已有观众打开的旧页面可刷新到新版，尽量避开演播期间切换。

## 回退与核对

```bash
cd "$HOME/mianrui-showcase-preview"  # 其他环境换成实际工作区
readlink /var/www/mianrui-showcase/current
readlink /var/www/mianrui-showcase/previous
bash scripts/update.sh --rollback
```

第二次成功发布后才有上一版。回退只改变网页指向，Git 分支不变。构建失败时原页面保留，修复后重新执行更新即可。脚本保留历史目录，定期核对磁盘占用。若使用自定义 SITE_DIR，首次更新、后续更新、回退与 Nginx 根目录必须一致。

试看时按底部主片时间核对。00:07 看岗位协查，00:20 核对一包双迹，00:51 对照交接与回查，01:10 拖动数字车间，01:45 看铁路实拍是否运动，01:59 逐个核对项目与数字，02:27 查看全国图，02:30 测试单侧遮挡，片尾试五问选看、自由探索和重新播放。业务结论另按 [素材来源](../reference.md) 与项目原始记录核实。

参考 [Nginx 静态内容配置](https://nginx.org/en/docs/beginners_guide.html) 与 [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/)。
