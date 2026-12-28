'use strict'
// The reference values follow the published stylesheet, including its spelling and precision.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const marked = require('../desktop/vendor/marked.umd.js')
const { components, tokens } = require('../catalog.json')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n?/g, '\n')
const source = read('ui/idock-ui.css')
const light = new Map(),
  dark = new Map()
for (const [, selector, block] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const theme = selector.includes('dark') ? dark : light
  for (const [, name, value] of block.matchAll(/(--du-[\w-]+)\s*:\s*([^;{}]+)/g)) {
    theme.set(name, value.trim().replace(/\s+/g, ' '))
  }
}
assert.deepEqual([...light.keys()].sort(), [...tokens].sort())
for (const name of dark.keys()) assert(light.has(name), name)
const headings = new Map(
  Object.entries({
    'on-d-c1': '文字与图形',
    'fill-p1': '填充',
    'bg-b1': '背景',
    'accent-blue': '强调色与浅色底',
    'vivid-1': '高饱和色',
    'soft-1': '柔和色',
    'c-v1-red': '命名色阶',
    'state-hover': '操作状态、玻璃与分区',
    'font-family-base': '字族与字重',
    'typo-headline-semibold-display-size': '标题排版',
    'typo-body-regular-xl-size': '正文排版',
    'radius-round-corner-xs': '圆角',
    'shadow-l1': '阴影与背景模糊',
    'texture-topbar': '表面纹理',
    'gradient-fill-tile': '渐变与描边',
    'glow-hover-color': '通用悬浮光效',
    'gap-4': '间距',
    'menu-solid-bg': '实色菜单',
    'font-size-xs': '通用字号与行高',
    'radius-xs': '通用圆角与尺寸',
    duration: '时长、缓动与禁用',
  }),
)
const code = (text) => '`' + text + '`'
const out = []
for (const name of tokens) {
  const group = headings.get(name.slice(5))
  if (group) out.push('### ' + group, '', '| 变量名 | 浅色 | 深色 |', '| --- | --- | --- |')
  const day = light.get(name),
    night = dark.get(name) ?? day
  out.push('| ' + code(name) + ' | ' + code(day) + ' | ' + (night === day ? '同浅色' : code(night)) + ' |')
  const next = tokens[tokens.indexOf(name) + 1]
  if (!next || headings.has(next.slice(5))) out.push('')
}
const table = out.join('\n') + '\n'
let md = read('DESIGN.md')
const start = md.indexOf('## 14 样式变量索引\n'),
  end = md.indexOf('## 15 交付验收\n')
assert(start !== -1 && end > start, 'Token chapter boundaries')
const first = md.indexOf('### ', start)
const index = first > start && first < end ? first : end
if (process.argv.includes('--write-tokens')) {
  md = md.slice(0, index) + table + md.slice(end)
  fs.writeFileSync(path.join(root, 'DESIGN.md'), md)
}
assert(
  md.slice(index, md.indexOf('## 15 交付验收\n')) === table,
  'Token tables differ from idock-ui.css. Run node scripts/check-guide.cjs --write-tokens',
)
assert(md.length < 100000, 'Document exceeds clipboard limit')
const nodes = marked.lexer(md)
const headings2 = nodes.filter((n) => n.type === 'heading' && n.depth === 2).map((n) => n.text)
assert.equal(headings2.length, 15)
headings2.forEach((name, i) => assert(name.startsWith(String(i + 1).padStart(2, '0') + ' '), name))
const tags = [...md.slice(md.indexOf('## 13 组件速查'), start).matchAll(/^\| `(du-[\w-]+)` \|/gm)].map(
  (m) => m[1],
)
assert.deepEqual(tags.sort(), components.map((c) => c.tag).sort())
const demos = nodes.filter((n) => n.type === 'html').map((n) => n.raw.trim())
assert.deepEqual(
  demos,
  ['overview', 'nav', 'device', 'controls'].map((x) => '<!-- demo:' + x + ' -->'),
)
const ids = headings2.map((x) => '#' + x.replace(/\s+/g, '-'))
marked.walkTokens(nodes, (t) => {
  if (t.type === 'link') assert(ids.includes(t.href), 'Unexpected link ' + t.href)
  if (t.type === 'image') throw Error('Use a local demo for images')
  if (t.type === 'code' && t.lang === 'js') new vm.Script(t.text)
  if (t.type === 'table') for (const row of t.rows) assert.equal(row.length, t.header.length)
})
for (const f of ['desktop/guide.js', 'desktop/vendor/marked.umd.js', 'desktop/vendor/purify.min.js'])
  new vm.Script(read(f))
console.log(
  'DESIGN.md · ' +
    headings2.length +
    ' chapters · ' +
    demos.length +
    ' live samples · ' +
    tags.length +
    ' components · ' +
    tokens.length +
    ' variables · ' +
    tokens.filter((k) => dark.has(k) && dark.get(k) !== light.get(k)).length +
    ' theme changes',
)
