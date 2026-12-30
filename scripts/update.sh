#!/usr/bin/env bash
# Ubuntu 专用。用普通部署用户执行，先生成完整版本，再切换 Nginx 的静态目录。
set -euo pipefail
umask 022
cd -- "$(dirname -- "$0")/.."
site=${SITE_DIR:-/var/www/mianrui-showcase}

# 拒绝误用已有路径，错误直接中止，不清理现有版本。
fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

# 在站点目录内原子替换符号链接，不改写目标目录。
point_to() {
  local name=$1 target=$2 temp
  temp=$(mktemp -d "$site/.link.XXXXXXXX")
  ln -s -- "$target" "$temp/link"
  mv -Tf -- "$temp/link" "$site/$name"
  rmdir -- "$temp"
}

# 校验入口和演播依赖，未生成的资源不能替换现用版本。
check_site() {
  local dir=$1 file
  for file in "$dir"/{index.html,config.js,media/hero.webp,media/heat.webp,media/rise.mp3,media/rail.mp4,media/workshop.bin,assets/index-*.js,assets/index-*.css}; do
    [[ -s "$file" ]] || fail "站点文件缺失或为空 $file"
  done
}

# 只更新当前受控分支。若拉取时脚本自身改变，交给新版脚本重新执行。
update() {
  local branch before revision dir
  branch=$(git branch --show-current)
  [[ "$branch" == main || "$branch" == mianrui-showcase/sasuke ]] || fail "请检查部署分支 $branch"
  [[ -z "$(git status --porcelain)" ]] || fail "仓库有本地改动，请先核对"
  before=$(git rev-parse HEAD)
  git pull --ff-only origin "$branch"
  revision=$(git rev-parse HEAD)
  [[ "$revision" == "$(git rev-parse FETCH_HEAD)" ]] || fail "本地提交与远端不一致"
  if ! git diff --quiet "$before" "$revision" -- scripts/update.sh; then
    exec bash scripts/update.sh
  fi

  npm ci --include=dev --no-audit --no-fund
  npm run build
  check_site dist
  dir=$(mktemp -d "$site/releases/$(date -u +%Y%m%dT%H%M%SZ)-${revision:0:8}-XXXXXX")
  # 仅复制浏览器需要的文件，仓库、构建日志和离线单文件均不公开。
  cp -R -- dist/index.html dist/config.js dist/assets dist/media "$dir/"
  chmod -R u+rwX,go+rX "$dir"
  check_site "$dir"
  if [[ -L "$site/current" ]]; then
    point_to previous "$(readlink "$site/current")"
  fi
  point_to current "releases/${dir##*/}"
  printf '已发布 %s  %s\n' "$branch" "$revision"
}

# 整次执行共用站点锁。回退只切换静态文件，不修改 Git 历史。
main() {
  [[ "$site" == /* && "$site" != / ]] || fail "SITE_DIR 必须是独立站点的绝对路径"
  [[ -d "$site" && -w "$site" ]] || fail "请先创建可写站点目录 $site"
  exec 9>"$site/.update.lock"
  flock -n 9 || fail "另一个更新任务正在运行"
  for link in current previous; do
    [[ ! -e "$site/$link" || -L "$site/$link" ]] || fail "$site/$link 已存在且不是符号链接"
  done
  if [[ $# == 1 && "$1" == --rollback ]]; then
    [[ -L "$site/previous" ]] || fail "没有可回退的上一版"
    check_site "$site/previous"
    point_to current "$(readlink "$site/previous")"
    printf '已回退到 %s\n' "$(readlink "$site/current")"
  elif [[ $# == 0 ]]; then
    mkdir -p -- "$site/releases"
    update
  else
    fail "用法 bash scripts/update.sh [--rollback]"
  fi
}
main "$@"
