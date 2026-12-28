'use strict'
const $ = (selector, scope = document) => scope.querySelector(selector)
const view = $('#view')
const nav = $('#nav')
const bridge = window.inspector
const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
let data,
  glyphs,
  page = 'devices',
  selected = 'DeviceCard',
  dispose = () => {}
const byName = new Map()
const readJSON = (path) =>
  fetch(path).then((response) => {
    if (!response.ok) throw Error(path)
    return response.json()
  })
async function copy(text) {
  try {
    if (!(await bridge.copy(text))) throw Error('Copy')
    idockUI.toast.success('已复制', { duration: 1300 })
  } catch {
    idockUI.toast.error('复制失败')
  }
}
$('#close').onclick = () => bridge.close()
$('#minimize').onclick = () => bridge.minimize()
$('#maximize').onclick = () => bridge.maximize()
bridge.onMaximize((max) => {
  const action = $('#maximize')
  action.name = max ? 'icon-copy_linear' : 'icon-maximize_linear'
  action.label = max ? '还原' : '最大化'
  action.closest('du-coachmark').content = action.label
})
const scheme = matchMedia('(prefers-color-scheme: dark)')
let appearance = 'light',
  beforeAppearance = 'devices'
function changeTheme(mode) {
  appearance = mode
  const theme = mode === 'system' ? (scheme.matches ? 'dark' : 'light') : mode
  const html = document.documentElement
  html.dataset.duTheme = theme
  html.setAttribute('theme-mode', theme)
  if (page === 'tokens') renderTokenList($('#filter').value)
}
scheme.addEventListener('change', () => {
  if (appearance === 'system') changeTheme('system')
})
$('#utility').addEventListener('click', (e) => {
  if (!data || page === 'appearance' || e.detail?.value !== 'theme') return
  $('#theme').hide()
  beforeAppearance = page
  show('appearance', page === 'devices' ? 'left' : '')
})
$('#back').onclick = () => show(beforeAppearance)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && page === 'appearance') show(beforeAppearance)
})
function renderAppearance() {
  view.innerHTML = `<section class="theme-setting-page" data-v-6729fe11>
    <div class="theme-setting-page__body" data-v-6729fe11>
      <du-card layout="focus-center" scrollable="false" class="theme-setting-panel" data-v-6729fe11>
        <du-segmented-button id="appearance-options" class="theme-setting-tabs" aria-label="主题" data-v-6729fe11 marker="capsule" value="${appearance}">
          <span value="light"><du-icon name="icon-sun_linear" size="16" decorative></du-icon><span>浅色</span></span>
          <span value="dark"><du-icon name="icon-moon_linear" size="16" decorative></du-icon><span>深色</span></span>
          <span value="system"><du-icon name="icon-a-followsistem_linear" size="16" decorative></du-icon><span>跟随系统</span></span>
        </du-segmented-button>
        <div class="theme-preview-scroller">
          <h2>设备卡片预览</h2>
          <div class="theme-preview-cards">${devices.map(deviceCard).join('')}</div>
        </div>
      </du-card>
    </div>
  </section>`
  $('.theme-setting-panel').scrollable = false
  $('#appearance-options').addEventListener('update:value', (e) => changeTheme(e.detail))
  view.querySelectorAll('article').forEach((el, i) => {
    bindDevice(el, devices[i])
    el.onclick = () => {
      currentDevice = devices[i]
      selected = 'DeviceCard'
      show('components')
    }
  })
}
const routeMotion = new AnimeManager()
function slideFromHome(direction) {
  const exiting = document.createElement('div')
  exiting.className = 'devices app-route-connect-page app-route-connect-page--leaving-' + direction
  exiting.setAttribute('data-v-ec3b62cc', '')
  exiting.inert = true
  $('#workspace').append(exiting)
  exiting.moveBefore(view.firstElementChild, null)
  const remove = () => exiting.remove()
  exiting.addEventListener('animationend', (e) => {
    if (e.target === exiting) remove()
  })
  setTimeout(remove, 350)
}
$('#logo').addEventListener('click', () => {
  if (data) show('devices')
})
$('.app-header').ondblclick = (e) => {
  if (e.target === e.currentTarget) bridge.maximize()
}
nav.addEventListener('click', (event) => {
  const next = event.detail?.value
  if (data && next !== page && ['devices', 'components', 'icons', 'tokens', 'guide'].includes(next))
    show(next)
})
function bindChoice(item, action) {
  item.onclick = action
  item.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      item.click()
    }
  }
}
function selectChoice(item, active) {
  item.active = active
  item.hoverGlow = active
  item.setAttribute('aria-pressed', String(active))
}
function show(next, direction = '') {
  const motion =
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    typeof view.moveBefore === 'function' &&
    typeof view.animate === 'function'
  routeMotion.clearWithin(view)
  dispose()
  $('#workspace .app-route-connect-page')?.remove()
  if (page === 'devices' && direction && motion && view.firstElementChild) slideFromHome(direction)
  dispose = () => {}
  page = next
  document.body.dataset.page = page
  nav
    .querySelectorAll('span[value]')
    .forEach((el) => el.setAttribute('aria-current', el.getAttribute('value') === page ? 'page' : 'false'))
  view.className = page
  view.scrollTop = 0
  view.replaceChildren()
  if (page === 'devices') renderDevices()
  if (page === 'components') renderLibrary()
  if (page === 'guide') {
    dispose = renderGuide(view, data, copy, (component) => {
      selected = component
      show('components')
    })
  }
  if (page === 'appearance') renderAppearance()
  if (motion && (page === 'appearance' || direction === 'up')) {
    routeMotion.add(page === 'appearance' ? view.firstElementChild : view, {
      effect: direction === 'up' ? 'slide-up' : 'slide-left',
    })
  }
  if (page === 'icons' || page === 'tokens') renderInventory()
}
function searchBox(placeholder) {
  return `<du-input id="filter" variant="search" placeholder="${placeholder}" clearable block></du-input>`
}
function renderLibrary() {
  view.innerHTML = `<aside>
    <div class="searchbox">${searchBox('搜索组件名或标签')}</div>
    <div id="library-list"></div>
  </aside><section id="detail"></section>`
  const filter = $('#filter')
  filter.addEventListener('update:value', (e) => renderList(e.detail))
  renderList('')
  inspect(selected)
}
function renderList(term) {
  const query = String(term || '')
    .trim()
    .toLowerCase()
  const list = $('#library-list')
  const html = groups
    .map(([title, names]) => {
      const matches = names
        .split(' ')
        .filter((name) =>
          [name, samples[name][0], byName.get(name).tag].join(' ').toLowerCase().includes(query),
        )
      if (!matches.length) return ''
      return (
        `<h3>${title}</h3>` +
        matches
          .map(
            (
              name,
            ) => `<du-capsule-choice tabindex="0" role="button" data-component="${name}" type="gray" glow-mode="follow" ${name === selected ? 'active hover-glow' : ''} choice-title="${samples[name][0]}" aria-pressed="${name === selected}">
      <small slot="actions">${name}</small>
    </du-capsule-choice>`,
          )
          .join('')
      )
    })
    .join('')
  list.innerHTML = html || '<p class="empty">没有匹配的组件</p>'
  list
    .querySelectorAll('[data-component]')
    .forEach((btn) => bindChoice(btn, () => inspect(btn.dataset.component)))
}
const layerScript = `const layer = document.querySelector('#layer')
document.querySelector('#open-layer').onclick = () => {
  layer.open = true
  if (layer.localName === 'du-overlay') setTimeout(() => { layer.open = false }, 1000)
}
const closeButton = document.querySelector('#dismiss-layer')
if (closeButton) closeButton.onclick = () => { layer.open = false }`
const motionByTag = new Map()
function motionPanel(tag) {
  const motion = motionByTag.get(tag)
  const notes = {
    'du-segmented-button':
      '顶栏隐藏选中标记，光斑跟随最近的项目。按住鼠标，光斑会放大。下方分段选择器会移动选中标记。',
    'du-action-icon': '内部使用隐藏标记的分段按钮，光效模式为 segmented-topbar。',
    'du-glow-effect': '跟随、按压和移出由脚本控制。顶栏光斑模糊 30px，按压缩放到 1.5 倍，移出淡出 180ms。',
    'du-device-card':
      '普通卡片悬浮时放大至 1.02 倍。指针旋转上限为每轴 2°，跟随用时 100ms，移出后用 360ms 复位。首页两种视图的切换用时 420ms。',
    'du-capsule-choice': '选中项采用胶囊跟随光效，未选中项使用原有的悬浮和按下样式。',
    'du-popup-panel': '外层遮罩与内部面板共同控制弹出效果。打开和关闭预览即可观察。',
    'du-toast': '点击“播放通知”调用 idock UI 的全局提示。',
  }
  const info =
    notes[tag] ||
    (!motion.timings.length ? '组件没有直接声明 CSS 动画或过渡。子组件和脚本仍可产生动态效果。' : '')
  const states = motion.states.join(' · ')
  const keys = motion.keyframes.join(' · ')
  return `<details class="motion" data-motion="${tag}">
    <summary>样式与动画<span>${motion.timings.length} 条声明　${motion.keyframes.length} 组关键帧</span></summary>
    ${info ? '<p>' + info + '</p>' : ''}
    ${states ? '<p>样式状态　<code>' + states + '</code></p>' : ''}
    ${keys ? '<p>关键帧　<code>' + keys + '</code></p>' : ''}
    ${motion.timings.map((line) => '<code class="timing">' + escapeHTML(line.replace(' ', ': ')) + '</code>').join('')}
    </details>`
}
function copyExample(name, markup) {
  if (markup.includes('id="layer"')) {
    const setup = exampleSetup[name]
    const extra = setup ? '\n;(' + setup.toString() + ')(layer)' : ''
    return markup + '\n\n<script>\n' + layerScript + extra + '\n</script>'
  }
  if (name === 'DeviceCard')
    return `<link rel="stylesheet" href="./client-layout.css">
<link rel="stylesheet" href="./device.css">
${markup}

<script src="./home.js"></script>
<script>
const shell = document.querySelector('[data-home-card-key="${currentDevice.image}"]')
bindDevice(shell, devices.find(item => item.image === shell.dataset.homeCardKey))
</script>`
  const code = exampleSetup[name]
  return code ? markup + '\n\n<script>\n(' + code.toString() + ')(document)\n</script>' : markup
}
function inspect(name) {
  dispose()
  selected = name
  for (const btn of view.querySelectorAll('[data-component]'))
    selectChoice(btn, btn.dataset.component === name)
  const entry = $('[data-component="' + name + '"]')
  if (entry) entry.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  const item = byName.get(name)
  const [title, sample, description] = samples[name]
  const markup = typeof sample === 'function' ? sample() : sample
  const code = copyExample(name, markup)
  const ctor = customElements.get(item.tag)
  const attrs = new Set(ctor.observedAttributes)
  const detail = $('#detail')
  detail.scrollTop = 0
  detail.innerHTML = `<div class="detail-inner">
    <div class="section-heading">
      <div class="title-lockup"><h1>${title}</h1><code>${item.tag}</code></div>
      <du-action-icon name="icon-refresh2_linear" label="重置示例" title="重置示例" id="reset"></du-action-icon>
    </div>
    <div id="stage" data-example="${name}"></div>
    ${description ? `<p class="hint">${description}</p>` : ''}
    ${motionPanel(item.tag)}
    <div class="code-box">
      <div class="code-title"><strong>用法</strong><du-button variant="secondary" size="mini" icon="icon-copy_linear" id="copy-code">复制代码</du-button></div>
      <pre><code>${escapeHTML(code)}</code></pre>
    </div>
    <div class="meta-block">
      <h2>组件接口</h2>
      <div class="row"><b>框架导出</b><code>${item.name}</code>${item.vueDefaultPassive ? '<span class="subtle">Vue 默认受控</span>' : ''}</div>
      <div class="row"><b>阅读副本</b><span class="subtle">idock-ui.global.js　样式第 ${item.lines.style} 行　组件类第 ${item.lines.component} 行　render 第 ${item.lines.render} 行</span></div>
      <div class="row"><b>原生事件</b><div class="pills">${item.events.map((e) => `<code>${e}</code>`).join('') || '—'}</div></div>
      ${item.events.length ? '<div class="row"><b>最近事件</b><output id="last-event">操作组件后查看事件数据</output></div>' : ''}
      ${
        item.props.length
          ? `<table><thead><tr><th>HTML 属性</th><th>JS 属性</th><th>Vue 绑定</th></tr></thead><tbody>
        ${item.props
          .map((p) => {
            const opt = ctor.elementProperties.get(p.js)
            const attr = typeof opt?.attribute === 'string' ? opt.attribute : p.js.toLowerCase()
            return `<tr><td>${attrs.has(attr) ? attr : '—'}</td><td>${p.js}</td><td>${p.vue}</td></tr>`
          })
          .join('')}</tbody></table>`
          : ''
      }
      ${
        item.events.length
          ? `<table><thead><tr><th>事件</th><th>React 回调</th></tr></thead><tbody>${Object.entries(
              item.reactEvents,
            )
              .map(([k, v]) => `<tr><td>${v}</td><td>${k}</td></tr>`)
              .join('')}</tbody></table>`
          : ''
      }
    </div></div>`
  $('#reset').onclick = () => inspect(name)
  $('#copy-code').onclick = () => copy(code)
  const stage = $('#stage')
  stage.innerHTML = markup
  const layer = $('#layer', stage)
  const dismiss = $('#dismiss-layer', stage)
  let timer
  if (layer) {
    $('#open-layer', stage).onclick = () => {
      layer.open = true
      if (layer.localName === 'du-overlay') {
        clearTimeout(timer)
        timer = setTimeout(() => {
          layer.open = false
        }, 1000)
      }
    }
    if (dismiss)
      dismiss.onclick = () => {
        layer.open = false
      }
  }
  if (name === 'DeviceCard') bindDevice($('.device-card-shell', stage), currentDevice)
  exampleSetup[name]?.(stage)
  const output = $('#last-event')
  stage.querySelectorAll(item.tag).forEach((element) => {
    for (const type of item.events)
      element.addEventListener(type, (e) => {
        if (e.composedPath()[0] !== element && type !== 'click') return
        let text
        try {
          text = JSON.stringify(e.detail)
        } catch {
          text = ''
        }
        output.textContent = (type + '  ' + (text ?? '')).slice(0, 220)
      })
  })
  dispose = () => {
    if (name === 'Toast') idockUI.toast.closeAll()
    clearTimeout(timer)
    if (layer) {
      layer.open = false
      layer.restorePortalBeforeUnmount?.()
      layer.remove()
    }
  }
}
function renderInventory() {
  const isIcons = page === 'icons'
  view.innerHTML = `<div class="inventory">
    <div class="section-heading">
      <div class="title-lockup"><h1>${isIcons ? '图标' : '样式变量'}</h1><span id="count"></span></div>
      <div class="searchbox">${searchBox(isIcons ? '搜索图标、名称或编码' : '搜索变量或值')}</div>
    </div>
    <p class="hint">${isIcons ? '点击图标复制 du-icon 用法' : '点击变量复制 var() 表达式，切换主题查看当前值'}</p>
    <div id="inventory-list"></div>
  </div>`
  const render = isIcons ? renderIconList : renderTokenList
  $('#filter').addEventListener('update:value', (e) => render(e.detail))
  render('')
}
function renderIconList(term = '') {
  const key = term.trim().toLowerCase()
  const hits = glyphs.filter((g) => `icon-${g.font_class} ${g.name} ${g.unicode}`.toLowerCase().includes(key))
  $('#count').textContent = hits.length
  const container = $('#inventory-list')
  container.innerHTML =
    hits
      .map((g) => {
        const name = escapeHTML('icon-' + g.font_class)
        return `<button data-icon="${name}" title="${name}"><du-icon name="${name}" size="30"></du-icon><span>${escapeHTML(g.font_class)}</span></button>`
      })
      .join('') || '<p class="empty">没有匹配的图标</p>'
  container.onclick = (e) => {
    const btn = e.target.closest('[data-icon]')
    if (btn) copy(`<du-icon name="${btn.dataset.icon}" size="24"></du-icon>`)
  }
}
function renderTokenList(term = '') {
  const key = term.trim().toLowerCase()
  const styles = getComputedStyle(document.documentElement)
  const all = data.tokens.map((t) => [t, styles.getPropertyValue(t).trim()])
  const hits = all.filter(([name, v]) => (name + ' ' + v).toLowerCase().includes(key))
  $('#count').textContent = hits.length
  const container = $('#inventory-list')
  container.innerHTML =
    hits
      .map(([name, value]) => {
        const swatch = CSS.supports('color', value) || value.includes('gradient(')
        return `<button data-token="${name}"><i style="${swatch ? 'background:var(' + name + ')' : ''}">${swatch ? '' : 'Aa'}</i>
      <div><code>${name}</code><small title="${escapeHTML(value)}">${escapeHTML(value) || '—'}</small></div></button>`
      })
      .join('') || '<p class="empty">没有匹配的变量</p>'
  container.onclick = (e) => {
    const btn = e.target.closest('[data-token]')
    if (btn) copy(`var(${btn.dataset.token})`)
  }
}
Promise.all([
  readJSON('../catalog.json'),
  readJSON('../ui/iconfont/iconfont.json'),
  readJSON('../motion.json'),
])
  .then(([catalog, icons, motions]) => {
    for (const row of motions) motionByTag.set(row.tag, row)
    data = catalog
    glyphs = icons.glyphs
    for (const item of data.components) {
      if (!customElements.get(item.tag) || !samples[item.name]) throw Error('缺少 ' + item.tag)
      byName.set(item.name, item)
    }
    show('devices')
    document.documentElement.dataset.ready = 'true'
  })
  .catch((error) => {
    console.error(error)
    view.textContent = '无法加载本地组件资源。' + error.message
  })
