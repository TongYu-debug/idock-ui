'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const text = (name) => fs.readFileSync(path.join(root, name), 'utf8')
const pkg = require('../package.json')
const brand = pkg.productName
assert.equal(brand, 'idock')
assert.equal(pkg.name, 'idock-ui')
assert.equal(pkg.private, true)
for (const file of [
  'README.md',
  'DESIGN.md',
  'API.md',
  'DESKTOP-CHECK.md',
  'MOTION.md',
  'readable/INDEX.md',
]) {
  assert.match(text(file), /^# idock /, file)
}
const html = text('desktop/index.html')
assert.ok(html.includes('class="idock-wordmark">idock</span>'))
assert.ok(html.includes('name="icon-idock-mark"'))
assert.equal(require('../catalog.json').brand, brand)
assert.equal(require('../assets.json').brand, brand)
const { glyphs } = require('../ui/iconfont/iconfont.json')
const symbols = glyphs.filter((g) => g.font_class.startsWith('idock-'))
assert.equal(symbols.length, 16)
assert.equal(new Set(glyphs.map((g) => g.unicode_decimal)).size, 499)
for (const glyph of symbols) {
  assert(glyph.unicode_decimal >= 0xf100 && glyph.unicode_decimal < 0xf110, glyph.font_class)
  assert(text('ui/iconfont/iconfont.svg').includes('glyph-name="' + glyph.font_class + '"'))
}
for (const file of [
  'desktop/index.html',
  'desktop/home.js',
  'desktop/guide.js',
  'desktop/examples.js',
  'ui/idock-ui.global.js',
  'ui/idock-ui.css',
]) {
  const body = text(file)
  assert.doesNotMatch(body, /https?:\/\/(?!www\.w3\.org\/)/, file + ' must stay local')
}
for (const device of ['Keys', 'Mouse', 'Audio'])
  assert.ok(text('desktop/home.js').includes("'idock " + device + "'"))
const images = fs.readdirSync(path.join(root, 'desktop/devices')).filter((f) => !f.startsWith('.'))
assert.equal(images.length, 6)
for (const file of images) {
  assert(file.endsWith('.svg'))
  const contents = text('desktop/devices/' + file)
  assert.match(contents, /<title>idock (Keys|Mouse|Audio)<\/title>/)
  assert.doesNotMatch(contents, /<image\b|<script\b|data:|href=/)
}
console.log('idock · verified shell, 6 device illustrations, 16 symbols and local UI references')
