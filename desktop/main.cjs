'use strict'
const { app, BrowserWindow, Menu, protocol, session, ipcMain, clipboard } = require('electron')
const path = require('node:path')
const fs = require('node:fs/promises')
const root = path.resolve(__dirname, '..')
const smoke = process.argv.includes('--smoke')
const scheme = 'idockui'
const entry = scheme + '://local/desktop/index.html'
const start = Date.now()
const errors = []
const loaded = new Set()
const allowed = new Set([
  'desktop/index.html',
  'desktop/guide.js',
  'desktop/guide.css',
  'desktop/vendor/marked.umd.js',
  'desktop/vendor/purify.min.js',
  'DESIGN.md',
  'desktop/inspector.js',
  'desktop/examples.js',
  'desktop/client-flip.js',
  'desktop/client-transition.js',
  'desktop/client-route.css',
  'motion.json',
  'desktop/home.js',
  'desktop/inspector.css',
  'catalog.json',
  'desktop/device.css',
  'desktop/client-layout.css',
  'ui/idock-ui.global.js',
  'ui/idock-ui.css',
  'ui/vue/idock-ui.vue.js',
  'ui/react/idock-ui.react.js',
  ...require('../assets.json')
    .files.map((x) => x.file)
    .filter((f) => /^(ui\/(iconfont|fonts)|desktop\/(brand|devices))\//.test(f)),
])
const mime = {
  '.md': 'text/markdown; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}
protocol.registerSchemesAsPrivileged([
  { scheme, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
])
// Electron also embeds the application name in HTTP-style headers for local requests.
app.setName('idock')
if (process.platform === 'win32') app.setAppUserModelId('com.idock.ui')

app.on('window-all-closed', () => app.quit())
let win
// In the local macOS build, prefer the editable document next to the .app.
// A moved build also contains its own offline copy. No path comes from the reader.
async function readGuide() {
  if (app.isPackaged && process.platform === 'darwin' && !smoke) {
    const editable = path.resolve(process.resourcesPath, '../../..', 'idock-ui', 'DESIGN.md')
    try {
      const info = await fs.lstat(editable)
      if (info.isFile() && info.size < 2 * 1024 * 1024) return await fs.readFile(editable)
    } catch (e) {
      if (!['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(e.code)) throw e
    }
  }
  return fs.readFile(path.join(root, 'DESIGN.md'))
}
function attach(ses) {
  ses.setPermissionCheckHandler(() => false)
  ses.setPermissionRequestHandler((_contents, _permission, cb) => cb(false))
  ses.setDevicePermissionHandler(() => false)
  ses.webRequest.onBeforeRequest(
    { urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
    (details, cb) => {
      errors.push('Blocked ' + details.url)
      cb({ cancel: true })
    },
  )
  ses.protocol.handle(scheme, async (request) => {
    const url = new URL(request.url)
    const file = url.pathname.slice(1)
    if (url.host !== 'local' || !allowed.has(file) || request.method !== 'GET') {
      errors.push('Unexpected request ' + request.url)
      return new Response(null, { status: 404 })
    }
    try {
      const body = file === 'DESIGN.md' ? await readGuide() : await fs.readFile(path.join(root, file))
      loaded.add(file)
      return new Response(body, {
        headers: {
          'Content-Type': mime[path.extname(file)],
          'X-Content-Type-Options': 'nosniff',
          ...(file === 'DESIGN.md' ? { 'Cache-Control': 'no-store' } : {}),
        },
      })
    } catch (error) {
      errors.push(error.message)
      return new Response(null, { status: 404 })
    }
  })
}
function createWindow() {
  const ses = session.fromPartition('idock-inspector', { cache: false })
  attach(ses)
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1100,
    minHeight: 660,
    frame: false,
    icon: path.join(__dirname, 'brand', 'idock.png'),
    show: false,
    title: 'idock · 设计系统',
    backgroundColor: '#e6e7ed',
    webPreferences: {
      session: ses,
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      backgroundThrottling: !smoke,
    },
  })
  const wc = win.webContents
  wc.setWindowOpenHandler(() => ({ action: 'deny' }))
  wc.on('will-navigate', (e) => e.preventDefault())
  wc.on('will-attach-webview', (e) => e.preventDefault())
  wc.on('console-message', (event, level, legacyMessage) => {
    const item = typeof level === 'object' && level ? level : event
    const severity = item.level ?? level
    const message = String(item.message ?? legacyMessage ?? '')
    if (severity === 'error' || severity === 3) errors.push(message)
    if (smoke && (severity === 'error' || severity === 'warning' || severity >= 2))
      console.log(severity, message.slice(0, 300))
  })
  wc.on('render-process-gone', (_event, d) => {
    if (smoke) fail(new Error(d.reason))
  })
  for (const [action, run] of Object.entries({
    minimize: () => win.minimize(),
    maximize: () => (win.isMaximized() ? win.unmaximize() : win.maximize()),
    close: () => win.close(),
  }))
    ipcMain.on('inspector:' + action, (e) => {
      if (e.senderFrame === wc.mainFrame) run()
    })
  for (const evt of ['maximize', 'unmaximize'])
    win.on(evt, () => wc.send('inspector:maximized', win.isMaximized()))
  ipcMain.handle('inspector:copy', (e, text) => {
    if (e.senderFrame !== wc.mainFrame || typeof text !== 'string' || text.length > 100000) return false
    if (!smoke) clipboard.writeText(text)
    return true
  })
  win.once('ready-to-show', () => (smoke ? win.showInactive() : win.show()))
  return win.loadURL(entry)
}
function fail(error) {
  console.error(error, errors.slice(0, 6))
  app.exit(1)
}
app
  .whenReady()
  .then(async () => {
    if (smoke) app.dock?.hide()
    else if (process.platform === 'darwin') app.dock?.setIcon(path.join(__dirname, 'brand', 'idock.png'))
    Menu.setApplicationMenu(null)
    if (smoke) setTimeout(() => fail(new Error('Tests timed out')), 45000).unref()
    await createWindow()
    if (smoke) {
      const run = (expression) => win.webContents.executeJavaScript(expression)
      const test = require('../scripts/smoke.cjs')
      await test({ win, run, loaded, errors })
      if (errors.length) throw new Error('Renderer errors')
      console.log(
        'PASS · Electron ' +
          process.versions.electron +
          ' · ' +
          loaded.size +
          ' local assets · ' +
          (Date.now() - start) +
          ' ms',
      )
      app.exit(0)
    }
  })
  .catch(fail)
