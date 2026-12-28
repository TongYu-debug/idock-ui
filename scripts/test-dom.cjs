'use strict'
// UI logic tests only. jsdom does not measure paint, layout or native window behavior.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom')
const root = path.resolve(__dirname, '..')
const entry = 'idockui://local/desktop/index.html'
const loaded = new Set()
const errors = []
const copied = []
function localResource(input) {
  const url = new URL(input, entry)
  assert.equal(url.host, 'local')
  assert.equal(url.protocol, 'idockui:')
  const filename = path.join(root, url.pathname)
  assert(filename.startsWith(root + path.sep))
  loaded.add(url.pathname)
  return fs.readFileSync(filename)
}
class OfflineLoader extends ResourceLoader {
  fetch(url) {
    return Promise.resolve(localResource(url))
  }
}
const consoleProxy = new VirtualConsole()
consoleProxy.on('jsdomError', (e) => errors.push(e.detail?.message || e.message))
consoleProxy.on('error', (e) => errors.push(String(e)))
const dom = new JSDOM(localResource(entry), {
  url: entry,
  runScripts: 'dangerously',
  resources: new OfflineLoader(),
  pretendToBeVisual: true,
  virtualConsole: consoleProxy,
  beforeParse(w) {
    // Use the components' own fallback for browsers without ElementInternals.
    w.HTMLElement.prototype.attachInternals = undefined
    w.fetch = async (input) => new Response(localResource(input))
    w.ResizeObserver = w.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    w.matchMedia = (query) => ({
      matches: /pointer:\s*fine/.test(query),
      addEventListener() {},
      removeEventListener() {},
    })
    w.CSS = { escape: (s) => s, supports: () => true }
    w.HTMLElement.prototype.scrollIntoView = function () {}
    w.HTMLElement.prototype.scrollTo = function () {}
    w.HTMLElement.prototype.animate = function () {
      return { finished: Promise.resolve(), cancel() {}, play() {} }
    }
    w.CSSStyleSheet.prototype.replaceSync = function () {}
    w.document.fonts = { ready: Promise.resolve(), addEventListener() {}, removeEventListener() {} }
    w.document.adoptedStyleSheets = []
    Object.defineProperty(w.ShadowRoot.prototype, 'adoptedStyleSheets', {
      get() {
        return (this._s ??= [])
      },
      set(v) {
        this._s = v
      },
    })
    w.inspector = {
      copy: (text) => {
        copied.push(text)
        return true
      },
      onMaximize: () => {},
      maximize() {},
      minimize() {},
      close() {},
    }
  },
})
async function test() {
  const w = dom.window
  const result = await require('./check-renderer.cjs')(w)
  assert.equal(result.mounted, 48)
  const manual = fs.readFileSync(path.join(root, 'DESIGN.md'), 'utf8').replace(/\r\n?/g, '\n')
  assert.equal(copied.at(-3), 'var(--du-bg-b1)')
  assert.equal(
    copied.at(-2),
    manual.slice(manual.indexOf('## 14 样式变量索引'), manual.indexOf('## 15 交付验收')).trimEnd() + '\n',
  )
  assert.equal(copied.at(-1), manual)
  assert(loaded.has('/ui/iconfont/iconfont.css'))
  assert(loaded.has('/ui/iconfont/iconfont.js'))
  assert.equal(w.document.querySelectorAll('symbol[id^=icon-]').length, 499)
  // Render the real controlled switch through the React adapter.
  global.window = w
  global.document = w.document
  global.HTMLElement = w.HTMLElement
  global.SVGElement = w.SVGElement
  global.Element = w.Element
  global.Node = w.Node
  const React = require('react')
  const { createRoot } = require('react-dom/client')
  const { flushSync } = require('react-dom')
  const names = require('../catalog.json')
    .components.map((c) => c.name)
    .sort()
  const wrappers = w.idockUI.registerReactComponent(React)
  assert.deepEqual(Object.keys(wrappers).sort(), names)
  const host = w.document.createElement('div')
  w.document.body.append(host)
  const reactRoot = createRoot(host)
  let event
  flushSync(() =>
    reactRoot.render(
      React.createElement(wrappers.Switch, {
        checked: true,
        onUpdateChecked: (e) => {
          event = e
        },
      }),
    ),
  )
  const sw = host.querySelector('du-switch')
  await sw.updateComplete
  assert(sw.checked && sw.passive)
  sw.shadowRoot.querySelector('button').click()
  assert.equal(event.detail, false)
  assert(sw.checked)
  reactRoot.unmount()
  // Test the adapter with the Vue 3 runtime.
  {
    const Vue = require('vue')
    const components = w.idockUI.registerVueComponent(Vue)
    assert.deepEqual(Object.keys(components).sort(), names)
    const active = Vue.ref(true)
    const app = Vue.createApp({
      render: () =>
        Vue.h(components.Switch, {
          checked: active.value,
          'onUpdate:checked': (v) => {
            active.value = v
          },
        }),
    })
    app.mount(host)
    const element = host.querySelector('du-switch')
    await element.updateComplete
    assert(element.checked && element.passive)
    element.shadowRoot.querySelector('button').click()
    await Vue.nextTick()
    assert.equal(active.value, false)
    assert.equal(element.checked, false)
    app.unmount()
  }
  assert.deepEqual(errors, [])
  console.log('DOM tests passed', result, 'React mounted, Vue mounted')
}
test()
  .catch((e) => {
    console.error(e, errors.slice(0, 3))
    process.exitCode = 1
  })
  .finally(() => dom.window.close())
