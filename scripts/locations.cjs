'use strict'
const assert = require('node:assert/strict')
module.exports = function locations(components, read) {
  const src = read('readable/idock-ui.global.js').toString()
  const vue = read('readable/vue/idock-ui.vue.js').toString()
  const react = read('readable/react/idock-ui.react.js').toString()
  const line = (s, at) => {
    assert(at >= 0)
    return s.slice(0, at).split('\n').length
  }
  const exports = new Map([...src.matchAll(/p\.(Du[\w$]+) = ([\w$]+)\)/g)].map((m) => [m[1], m[2]]))
  const classes = new Map(
    [...src.matchAll(/(?<![\w$])([\w$]+) = class \1 extends /g)].map((m) => [m[1], m.index]),
  )
  const bindings = new Map(
    [...src.matchAll(/(?<![\w$])([\w$]+) = ([\w$]+)[,;\n]/g)]
      .filter((m) => classes.has(m[2]))
      .map((m) => [m[1], m[2]]),
  )
  const styles = new Map(
    [...src.matchAll(/(?<![\w$])([\w$]+)\.styles = ([\w$]+)/g)].map((m) => [
      m[1],
      { sym: m[2], pos: m.index },
    ]),
  )
  const declarations = new Map(
    [...src.matchAll(/(?<![\w$])([\w$]+) = (?:_\x60|\[\n)/g)].map((m) => [m[1], m.index]),
  )
  const table = components.map((c) => {
    const internal = bindings.get(exports.get(c.className))
    const start = classes.get(internal)
    const style = styles.get(internal)
    assert(style && start >= 0 && style.pos > start, c.tag)
    const render = src.indexOf('render() {', start)
    assert(render > start && render < style.pos, c.tag)
    const css = declarations.get(style.sym)
    assert(css >= 0 && css < style.pos, c.tag)
    c.lines = {
      style: line(src, css),
      component: line(src, start),
      render: line(src, render),
      vue: line(vue, vue.indexOf('tagName: "' + c.tag + '"')),
      react: line(react, react.indexOf('tagName: "' + c.tag + '"')),
    }
    return '| ' + c.tag + ' | ' + Object.values(c.lines).join(' | ') + ' |'
  })
  return [
    '# idock UI 组件代码位置',
    '',
    '这些行号只对应本目录下格式化后的文件。前三列位置在 idock-ui.global.js 中。Vue 和 React 两列分别对应 vue/idock-ui.vue.js 和 react/idock-ui.react.js。使用编辑器的跳转到行功能即可查看。',
    '',
    '组件类里可以看事件、属性和生命周期，render 方法里可以看结构与插槽。样式列指向该类引用的样式声明，部分声明会再引用共享样式。全局颜色、字号、间距和圆角在 idock-ui.css 中。',
    '',
    '这是编译产物的阅读副本。变量名保留了压缩后的形式。接入选用项目根目录下的 ui 文件夹。',
    '',
    '| 标签 | 样式 | 组件类 | render | Vue | React |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    ...table,
    '',
  ].join('\n')
}
