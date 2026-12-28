'use strict'
// Check the deployed idock UI registry against the committed motion baseline.
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { components } = require('../catalog.json')
const root = path.resolve(__dirname, '..')
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8')
const digest = (text) => createHash('sha256').update(text).digest('hex')
const errors = []
class Loader extends ResourceLoader {
  fetch(url) {
    const loc = new URL(url)
    if (loc.host === 'local' && loc.pathname === '/script.js')
      return Promise.resolve(Buffer.from(this.source))
    if (loc.pathname === '/iconfont/iconfont.css')
      return Promise.resolve(Buffer.from(read('ui/iconfont/iconfont.css')))
    throw Error('Unmapped asset ' + url)
  }
}
async function registry(source) {
  const loader = new Loader()
  loader.source = read(source + '/idock-ui.global.js')
  const v = new VirtualConsole()
  v.on('jsdomError', (e) => errors.push(e.message))
  const dom = new JSDOM('<!DOCTYPE html><head><script src="/script.js"></script></head><body></body>', {
    runScripts: 'dangerously',
    resources: loader,
    virtualConsole: v,
    url: 'idockui://local/index.html',
    beforeParse(w) {
      w.CSSStyleSheet.prototype.replaceSync = function () {}
      w.fetch = async (u) => new Response(await loader.fetch(u))
      w.document.adoptedStyleSheets = []
    },
  })
  await new Promise((done) => dom.window.addEventListener('load', done, { once: true }))
  const list = components.map(({ tag }) => {
    const ctor = dom.window.customElements.get(tag)
    assert(ctor, tag)
    const attributes = Array.from(ctor.observedAttributes)
    const css = ctor.elementStyles.map((s) => s.cssText).join('\n')
    assert(css.trim().length > 0, tag)
    const methods = Object.getOwnPropertyNames(ctor.prototype)
      .sort()
      .map((k) => {
        const d = Object.getOwnPropertyDescriptor(ctor.prototype, k)
        return [k, ...[d.value, d.get, d.set].map((f) => (typeof f === 'function' ? f.toString() : ''))]
      })
    const timings = [
      ...css.matchAll(/(?:^|[;{\s])(transition(?:-[\w-]+)?|animation(?:-[\w-]+)?)\s*:\s*([^;}]+)/gm),
    ].map((m) => m[1] + ' ' + m[2].trim().replace(/\s+/g, ' '))
    const keyframes = [...css.matchAll(/@keyframes\s+([^\s{]+)/g)].map((m) => m[1])
    const states = [
      'hover',
      'active',
      'focus',
      'disabled',
      'loading',
      'selected',
      'checked',
      'appear',
      'closing',
      'open',
      'readonly',
    ].filter(
      (k) =>
        css.includes(':' + k) || css.includes('[' + k) || css.includes('--' + k) || css.includes('is-' + k),
    )
    return {
      tag,
      styleSHA256: digest(css),
      classSHA256: digest(JSON.stringify(methods)),
      attributes,
      states,
      timings,
      keyframes,
    }
  })
  dom.window.close()
  return list
}
async function main() {
  const local = await registry('ui')
  assert.deepEqual(errors, [])
  if (!process.argv.includes('--write')) {
    const expected = JSON.parse(read('motion.json'))
    assert.equal(local.length, expected.length)
    local.forEach((c, i) => assert.deepEqual(c, expected[i], c.tag))
  }
  const docs = [
    '# idock 组件样式与动画',
    '',
    '本表记录 idock UI 的组件样式、属性与动画基准。运行 npm run compare 将当前组件的样式与方法摘要、观察属性和关键帧逐项对照 motion.json。',
    '',
    '声明只统计组件本身。嵌套效果记在对应子组件下，光效、弹层和视图变换另有桌面交互测试。实际效果还会受到父级尺寸、参数、主题和指针类型的影响。',
    '',
    '| 标签 | 样式基准 | 直接过渡或动画声明数 | 关键帧 | 样式中涉及的状态 |',
    '| --- | --- | ---: | --- | --- |',
    ...local.map(
      (x) =>
        '| ' +
        x.tag +
        ' | `' +
        x.styleSHA256.slice(0, 8) +
        '` | ' +
        x.timings.length +
        ' | ' +
        (x.keyframes.join('、') || '—') +
        ' | ' +
        (x.states.join('、') || '—') +
        ' |',
    ),
    '',
    '逐项声明与摘要保存在 motion.json。重新运行 npm run compare 可复核。',
    '',
  ].join('\n')
  for (const [name, content] of Object.entries({
    'MOTION.md': docs,
    'motion.json': JSON.stringify(local, null, 2) + '\n',
  })) {
    if (process.argv.includes('--write')) fs.writeFileSync(path.join(root, name), content)
    assert.equal(read(name), content, name)
  }
  console.log(
    'Matched',
    local.length,
    'component styles and classes,',
    local.flatMap((x) => x.timings).length,
    'CSS motion declarations and',
    local.flatMap((x) => x.keyframes).length,
    'keyframes',
  )
}
main().catch((e) => {
  console.error(e.message.slice(0, 500), errors)
  process.exitCode = 1
})
