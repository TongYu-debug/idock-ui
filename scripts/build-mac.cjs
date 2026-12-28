'use strict'
// Local macOS distribution. Keep the Electron license and sign the finished bundle last.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { productName, version } = require('../package.json')
const root = path.resolve(__dirname, '..')
const fromRoot = (...parts) => path.join(root, ...parts)
if (process.platform !== 'darwin') throw new Error('请在 Mac 上运行打包命令。')
const out = fromRoot('dist', 'idock-ui.app')
if (fs.existsSync(out)) throw new Error('已存在 dist/idock-ui.app，请先将它移到其他位置。')
const runtime =
  process.arch === 'arm64' && fs.existsSync(fromRoot('.runtime/Electron.app'))
    ? fromRoot('.runtime')
    : fromRoot('node_modules/electron/dist')
const app = path.join(runtime, 'Electron.app')
if (!fs.existsSync(app)) throw new Error('请先运行 npm ci 安装 Electron。')
const run = (file, args) => execFileSync(file, args, { stdio: 'inherit', cwd: root })
run(process.execPath, ['scripts/bundle.cjs'])
run(process.execPath, ['scripts/check-brand.cjs'])
run(process.execPath, ['scripts/check-guide.cjs'])
fs.mkdirSync(path.dirname(out), { recursive: true })
run('/usr/bin/ditto', [app, out])
const plist = path.join(out, 'Contents/Info.plist')
for (const [key, value] of Object.entries({
  CFBundleName: productName,
  CFBundleDisplayName: productName,
  CFBundleIdentifier: 'com.idock.ui',
  CFBundleShortVersionString: version,
  CFBundleVersion: version,
  CFBundleIconFile: 'idock.icns',
})) {
  run('/usr/bin/plutil', ['-replace', key, '-string', value, plist])
}
const resources = path.join(out, 'Contents/Resources')
const dest = path.join(resources, 'app')
fs.mkdirSync(path.join(dest, 'scripts'), { recursive: true })
for (const folder of ['desktop', 'ui']) {
  fs.cpSync(fromRoot(folder), path.join(dest, folder), {
    recursive: true,
    filter: (src) => !path.basename(src).startsWith('.'),
  })
}
for (const name of [
  'package.json',
  'assets.json',
  'catalog.json',
  'motion.json',
  'DESIGN.md',
  'scripts/smoke.cjs',
  'scripts/check-home.cjs',
  'scripts/check-renderer.cjs',
]) {
  fs.copyFileSync(fromRoot(name), path.join(dest, name))
}
for (const name of ['LICENSE', 'LICENSES.chromium.html']) {
  fs.copyFileSync(path.join(runtime, name), path.join(resources, name))
}
fs.copyFileSync(fromRoot('desktop/brand/idock.icns'), path.join(resources, 'idock.icns'))
run('/usr/bin/codesign', ['--force', '--deep', '--sign', '-', out])
run('/usr/bin/codesign', ['--verify', '--deep', '--strict', out])
console.log('idock macOS · ' + out)
