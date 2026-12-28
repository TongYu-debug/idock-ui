#!/bin/zsh
set -eu
cd -- "$(dirname "$0")"
local_bin=".runtime/Electron.app/Contents/MacOS/Electron"
npm_bin="node_modules/electron/dist/Electron.app/Contents/MacOS/Electron"
if [[ -x "$local_bin" && "$(uname -m)" == arm64 ]]; then
  exec "$local_bin" .
elif [[ -x "$npm_bin" ]]; then
  exec "$npm_bin" .
else
  echo "请先在此目录运行 npm install 安装 Electron。"
  exit 1
fi
