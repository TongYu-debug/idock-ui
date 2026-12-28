'use strict'
// Validate the local idock distribution and its generated documentation.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const root = path.resolve(__dirname, '..')
const build = process.argv.includes('--build')
const read = (name) => fs.readFileSync(path.join(root, name))
const generated = {}
const matches = (text, re) => Array.from(text.matchAll(re))
const inputs = [
  'ui',
  'desktop/brand',
  'desktop/devices',
  'desktop/vendor',
  'desktop/client-layout.css',
  'desktop/client-route.css',
  'desktop/client-flip.js',
  'desktop/client-transition.js',
]
function collect(name) {
  const item = path.join(root, name)
  if (fs.statSync(item).isDirectory())
    return fs
      .readdirSync(item)
      .filter((s) => !s.startsWith('.'))
      .flatMap((s) => collect(name + '/' + s))
  return [name]
}
const files = inputs
  .flatMap(collect)
  .sort()
  .map((file) => {
    const data = read(file)
    return { file, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') }
  })
generated['assets.json'] =
  JSON.stringify({ brand: 'idock', version: require('../package.json').version, files }, null, 2) + '\n'
const uiFiles = ['idock-ui.global.js', 'idock-ui.css', 'vue/idock-ui.vue.js', 'react/idock-ui.react.js']
if (build) {
  const { execFileSync } = require('node:child_process')
  const formatter = path.join(path.dirname(require.resolve('prettier/package.json')), 'bin/prettier.cjs')
  for (const name of uiFiles) {
    const target = path.join(root, 'readable', name)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    const pretty = execFileSync(
      process.execPath,
      [
        formatter,
        '--no-config',
        '--no-editorconfig',
        '--print-width',
        '110',
        '--end-of-line',
        'lf',
        '--stdin-filepath',
        name,
      ],
      { input: read('ui/' + name), maxBuffer: 5 * 1024 * 1024 },
    )
    fs.writeFileSync(target, pretty)
  }
}
const vue = read('ui/vue/idock-ui.vue.js').toString()
const react = read('ui/react/idock-ui.react.js').toString()
const vuePattern =
  /(\w+):r\(e,\{tagName:"(du-[^"]+)",elementClass:n\("([^"]+)","([^"]+)"\),propBindings:\[(.*?)\],events:\[(.*?)\],displayName:"([^"]+)",defaultPassive:(![01])\}\)/g
const reactPattern =
  /(\w+):(?:b\(e,)?t\(e,(?:p\(e,)?n\(\{react:e,tagName:"(du-[^"]+)",elementClass:a\("([^"]+)","([^"]+)"\),events:\{(.*?)\},displayName:"([^"]+)"/g
const reactMap = new Map(
  matches(react, reactPattern).map(([, name, tag, again, cls, bindings, display]) => {
    assert.equal(tag, again)
    const events = Object.fromEntries(
      matches(bindings, /(\w+):"([^"]+)"/g).map(([, handler, event]) => [handler, event]),
    )
    assert.equal(Object.keys(events).length, bindings ? bindings.split(',').length : 0, name)
    return [tag, { name, cls, display, events }]
  }),
)
const components = matches(vue, vuePattern).map(
  ([, name, tag, again, cls, bindings, eventNames, display, passive]) => {
    const r = reactMap.get(tag)
    assert.equal(again, tag)
    assert.deepEqual([r?.name, r?.cls, r?.display], [name, cls, display], tag)
    const props = matches(bindings, /vueProp:"([^"]+)",jsProp:"([^"]+)",clearOnUndefined:(![01])/g).map(
      ([, vue, js, clear]) => ({ vue, js, clearOnUndefined: clear === '!0' }),
    )
    assert.equal(props.length, matches(bindings, /vueProp:/g).length, tag)
    const events = JSON.parse('[' + eventNames + ']')
    assert.deepEqual([...events].sort(), Object.values(r.events).sort(), tag)
    return {
      name,
      tag,
      className: cls,
      props,
      events,
      vueDefaultPassive: passive === '!0',
      reactEvents: r.events,
    }
  },
)
assert.equal(reactMap.size, 48)
assert.equal(new Set(components.map((x) => x.tag)).size, 48)
assert.equal(components.length, 48)
const css = read('ui/idock-ui.css').toString()
const tokens = [...new Set(matches(css, /(--du-[-\w]+):/g).map((x) => x[1]))]
const glyphs = JSON.parse(read('ui/iconfont/iconfont.json')).glyphs
const iconCSS = read('ui/iconfont/iconfont.css').toString()
const sprite = read('ui/iconfont/iconfont.js').toString()
const icons = glyphs.length
assert.equal(new Set(glyphs.map((g) => g.font_class)).size, icons)
for (const { font_class } of glyphs) {
  assert(iconCSS.includes('.icon-' + font_class + ':before'), font_class)
  assert(sprite.includes('<symbol id="icon-' + font_class + '"'), font_class)
}
assert.equal(icons, 499)
assert.equal(tokens.length, 205)
generated['readable/INDEX.md'] = require('./locations.cjs')(components, read)
generated['catalog.json'] =
  JSON.stringify(
    { brand: 'idock', version: require('../package.json').version, components, tokens, icons },
    null,
    2,
  ) + '\n'
generated['API.md'] = [
  '# idock UI 组件索引',
  '',
  '这份表来自同一版本的 Vue 和 React 适配层。属性列使用 JavaScript 属性名。原生元素的 HTML 属性拼写以 Lit 声明为准。Vue 默认受控的组件可用对应的 v-model 参数同步。完整映射见 catalog.json。',
  '',
  '| HTML 标签 | 框架导出名 | 属性 | 原生事件 | Vue 默认受控 |',
  '| --- | --- | --- | --- | --- |',
  ...components.map(
    (c) =>
      '| `' +
      c.tag +
      '` | ' +
      c.name +
      ' | ' +
      (c.props.map((p) => p.js).join(', ') || '—') +
      ' | ' +
      (c.events.join(', ') || '—') +
      ' | ' +
      (c.vueDefaultPassive ? '是' : '—') +
      ' |',
  ),
  '',
].join('\n')
for (const [file, content] of Object.entries(generated)) {
  if (build) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), content)
  }
  assert(read(file).equals(Buffer.from(content)), file + ' differs from the expected build')
}
console.log(
  'Verified %d source files, %d components, %d CSS properties and %d icons.',
  files.length,
  components.length,
  tokens.length,
  icons,
)
