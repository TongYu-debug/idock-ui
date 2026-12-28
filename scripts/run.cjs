'use strict'
const { spawn } = require('node:child_process')
const { existsSync } = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const local = path.join(root, '.runtime/Electron.app/Contents/MacOS/Electron')
let binary
if (process.platform === 'darwin' && process.arch === 'arm64' && existsSync(local)) {
  binary = local
} else {
  try {
    binary = require('electron')
  } catch {
    console.error('请先在项目目录运行 npm install 安装 Electron。')
    process.exit(1)
  }
}
const proc = spawn(binary, [root, ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' })
proc.on('error', (e) => {
  console.error(e)
  process.exitCode = 1
})
proc.on('exit', (code) => {
  process.exitCode = code ?? 1
})
