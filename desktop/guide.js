'use strict'
// DESIGN.md is the only source of chapter text. All live controls below are trusted
// local templates. No HTML or code supplied by a document is evaluated.
const renderGuide = (() => {
  const memory = { chapter: 0, scroll: 0, rail: 0, mode: 'read', query: '' }
  const create = (tag, cls, content) => {
    const el = document.createElement(tag)
    if (cls) el.className = cls
    if (content != null) el.textContent = content
    return el
  }
  const parser = new marked.Marked({ gfm: true, renderer: { html: () => '', image: ({ text }) => text } })
  function chaptersOf(markdown) {
    const parts = []
    let offset = 0
    for (const tok of marked.lexer(markdown)) {
      if (tok.type === 'heading' && tok.depth === 2) {
        const index = markdown.indexOf(tok.raw, offset)
        if (index < 0) continue
        offset = index + tok.raw.length
        parts.push({ heading: tok.text, title: tok.text.replace(/^\d+\s+/, ''), start: index, body: offset })
      }
    }
    if (!parts.length) parts.push({ heading: '设计规范', title: '设计规范', start: 0, body: 0 })
    return parts.map((p, i) => {
      const end = parts[i + 1]?.start ?? markdown.length
      const source = markdown.slice(i ? p.start : 0, end)
      const body = markdown.slice(p.body, end)
      return {
        ...p,
        index: i,
        source,
        body,
        searchText: (p.heading + '\n' + body).toLowerCase(),
        demo: body.match(/<!-- demo:(\w+) -->/)?.[1],
      }
    })
  }
  function safeMarkdown(markdown) {
    const fragment = DOMPurify.sanitize(parser.parse(markdown), {
      RETURN_DOM_FRAGMENT: true,
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
      ALLOWED_TAGS: [
        'p',
        'strong',
        'em',
        'ul',
        'ol',
        'li',
        'pre',
        'code',
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'hr',
        'blockquote',
        'table',
        'thead',
        'tbody',
        'th',
        'tr',
        'td',
        'a',
        'br',
        'del',
        'input',
      ],
      ALLOWED_ATTR: ['href', 'start', 'disabled', 'checked', 'type'],
    })
    for (const node of fragment.querySelectorAll('input')) {
      if (node.getAttribute('type') !== 'checkbox') node.remove()
      else node.disabled = true
    }
    for (const link of fragment.querySelectorAll('a')) {
      const target = link.getAttribute('href') || ''
      if (!target.startsWith('#')) link.replaceWith(...link.childNodes)
      else {
        link.dataset.chapterLink = target.slice(1)
        link.removeAttribute('href')
        link.tabIndex = 0
        link.setAttribute('role', 'link')
      }
    }
    return fragment
  }
  function demo(name) {
    const block = create('div', 'guide-demo')
    block.dataset.demo = name
    if (name === 'overview') {
      block.innerHTML = `<div class="guide-sample">
        <du-device-card type="container" glow-mode="follow" interaction-target="parent" hover-glow hover-scale hover-rotate></du-device-card>
        <div class="guide-image"><img alt="idock Keys 冰蓝" src="devices/keyboard.svg" draggable="false"></div></div>
        <div class="guide-example">
          <strong>idock Keys</strong><span>移动鼠标，观察光斑与阴影</span>
          <du-segmented-button value="ice" marker="capsule" glow-mode="follow" item-glow-mode="segmented-text" aria-label="示例配色">
            <span value="ice">冰蓝</span><span value="black">岩黑</span>
          </du-segmented-button>
          <label>悬浮动效<du-switch checked aria-label="悬浮动效"></du-switch></label>
        </div>`
      const img = block.querySelector('img')
      block.querySelector('du-segmented-button').addEventListener('update:value', (e) => {
        const dark = e.detail === 'black'
        img.alt = 'idock Keys ' + (dark ? '岩黑' : '冰蓝')
        img.src = dark ? 'devices/keyboard-black.svg' : 'devices/keyboard.svg'
      })
      const card = block.querySelector('du-device-card')
      const toggle = block.querySelector('du-switch')
      const setMotion = (enabled) => {
        card.hoverScale = card.hoverRotate = card.hoverGlow = enabled
        card.glowMode = enabled ? 'follow' : 'none'
      }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        toggle.checked = false
        setMotion(false)
      }
      toggle.addEventListener('update:checked', (e) => setMotion(e.detail))
    } else if (name === 'nav') {
      block.innerHTML = `<div class="guide-comparison">
        <du-segmented-button class="app-header__action-group app-header__primary-group" data-v-c66c9cd5 value="" marker="hidden" selectable="false" glow-mode="follow" container-glow-mode="segmented-topbar" container-glow-flow="item" aria-label="顶栏光效演示">
          <span value="device"><du-icon name="icon-device_linear" size="20" decorative></du-icon><span>设备</span></span>
          <span value="settings"><du-icon name="icon-setup3_linear" size="20" decorative></du-icon><span>配置管理</span></span>
        </du-segmented-button><span>滑过并按住，观察光斑宽度</span></div>
        <div class="guide-comparison">
          <du-segmented-button value="low" marker="capsule" glow-mode="follow" item-glow-mode="segmented-text" aria-label="选中标记演示">
          <span value="low">低</span><span value="mid">中</span><span value="high">高</span>
          </du-segmented-button><span>点击换档，观察选中标记</span></div>`
    } else if (name === 'device') {
      block.innerHTML = deviceCard(devices[0])
      bindDevice(block.querySelector('article'), devices[0])
    } else if (name === 'controls') {
      block.innerHTML = `<du-card scrollable="false" card-title="键盘背光" description="关闭后保留当前亮度">
        <du-switch slot="actions" checked aria-label="背光开关"></du-switch>
        <du-slider label="亮度" min="0" max="100" step="5" value="65" width="auto" show-value unit="%"></du-slider>
        </du-card>`
      block.querySelector('du-switch').addEventListener('update:checked', (e) => {
        block.querySelector('du-slider').disabled = !e.detail
      })
    } else return null
    return block
  }
  function highlight(root, query) {
    if (!query) return
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    for (const node of nodes) {
      if (node.parentElement.closest('.guide-demo,.guide-copy')) continue
      const original = node.textContent
      const lower = original.toLowerCase()
      let p = 0,
        idx = lower.indexOf(query)
      if (idx < 0) continue
      const parts = []
      while (idx >= 0) {
        parts.push(original.slice(p, idx), create('mark', null, original.slice(idx, idx + query.length)))
        p = idx + query.length
        idx = lower.indexOf(query, p)
      }
      node.replaceWith(...parts, original.slice(p))
    }
  }
  function makeCopy(label, action) {
    const button = create('du-button', 'guide-copy', label)
    button.setAttribute('variant', 'secondary')
    button.setAttribute('size', 'small')
    button.setAttribute('icon', 'icon-copy_linear')
    button.addEventListener('click', action)
    return button
  }
  function enhance(article, catalog, onCopy, onSample) {
    const tags = new Map(catalog.components.map((x) => [x.tag, x.name]))
    const tokens = new Set(catalog.tokens)
    for (const table of article.querySelectorAll('table')) {
      const wrap = create('div', 'guide-table')
      table.replaceWith(wrap)
      wrap.append(table)
    }
    for (const pre of article.querySelectorAll('pre')) {
      const code = pre.textContent
      const wrap = create('div', 'guide-code')
      pre.replaceWith(wrap)
      wrap.append(
        pre,
        makeCopy('复制', () => onCopy(code)),
      )
    }
    for (const code of article.querySelectorAll('code')) {
      if (code.closest('pre')) continue
      const value = code.textContent.trim()
      const component = tags.get(value)
      if (component || tokens.has(value)) {
        const btn = create('button', 'guide-ref')
        btn.type = 'button'
        if (component) {
          btn.dataset.exampleLink = component
          btn.title = '查看组件示例 · ' + component
          btn.onclick = () => onSample(component)
        } else {
          btn.dataset.variable = value
          btn.title = '复制 var(' + value + ')'
          btn.onclick = () => onCopy('var(' + value + ')')
        }
        code.replaceWith(btn)
        btn.append(code)
      }
      if (/^#[0-9a-f]{6}$/i.test(value) || /^rgba?\([\d., %]+\)$/.test(value)) {
        const swatch = create('i', 'guide-color')
        swatch.style.backgroundColor = value
        swatch.setAttribute('aria-hidden', 'true')
        code.prepend(swatch)
      }
    }
  }
  return function mount(view, catalog, onCopy, onSample) {
    view.innerHTML = `<aside class="guide-rail">
        <div class="searchbox"><du-input id="guide-search" variant="search" placeholder="搜索章节、组件或变量" clearable block aria-label="搜索设计规范"></du-input></div>
        <div class="guide-rail-title"><strong>章节目录</strong><span id="guide-count" aria-live="polite"></span></div>
        <nav id="guide-toc" aria-label="规范章节"></nav>
        <div class="guide-foot"><span>DESIGN.md</span><du-button id="guide-copy-all" size="small" variant="secondary" icon="icon-copy_linear">复制全文</du-button></div>
      </aside>
      <section class="guide-page" aria-labelledby="guide-heading">
        <div class="guide-top"><div><span id="guide-number"></span><h1 id="guide-heading">设计规范</h1></div>
          <div class="guide-tools">
            <du-segmented-button id="guide-mode" value="read" marker="capsule" item-glow-mode="segmented-text" glow-mode="follow" aria-label="查看方式"><span value="read">阅读</span><span value="source">Markdown</span></du-segmented-button>
            <du-button variant="secondary" icon="icon-copy_linear" id="guide-copy" size="small">复制本章</du-button>
            <du-action-icon id="guide-reload" name="icon-refresh2_linear" title="重新读取 DESIGN.md" label="重新读取设计规范"></du-action-icon>
          </div>
        </div>
        <div class="guide-scroll" tabindex="0" role="region" aria-label="规范正文"><article id="guide-body">正在读取设计规范…</article>
          <div id="guide-pages"></div>
        </div>
      </section>`
    const find = (selector) => view.querySelector(selector)
    const list = find('#guide-toc'),
      body = find('#guide-body'),
      scroller = find('.guide-scroll')
    const search = find('#guide-search'),
      switcher = find('#guide-mode'),
      footer = find('#guide-pages'),
      heading = find('#guide-heading')
    const full = find('#guide-copy-all'),
      chapterCopy = find('#guide-copy'),
      reload = find('#guide-reload')
    const controller = new AbortController()
    let doc = '',
      chapters = [],
      current = memory.chapter,
      query = memory.query,
      mode = memory.mode,
      disposed = false,
      version = 0,
      scrollFrame = 0
    const queryKey = () => query.trim().toLowerCase()
    const matches = () => {
      const key = queryKey()
      if (!key) return chapters
      const rank = (p) => (p.heading.toLowerCase().includes(key) ? 0 : 1)
      return chapters.filter((p) => p.searchText.includes(key)).sort((a, b) => rank(a) - rank(b))
    }
    function renderList() {
      const scroll = list.scrollTop
      const results = matches()
      find('#guide-count').textContent = queryKey()
        ? results.length + ' / ' + chapters.length
        : chapters.length + ' 章'
      list.replaceChildren()
      for (const chapter of results) {
        const item = create('du-capsule-choice')
        item.dataset.chapter = chapter.index
        item.tabIndex = 0
        item.setAttribute('role', 'button')
        item.setAttribute('choice-title', chapter.title)
        item.setAttribute('glow-mode', 'follow')
        item.setAttribute('type', 'gray')
        const index = create('span', 'guide-chapter-number', String(chapter.index + 1).padStart(2, '0'))
        index.slot = 'start'
        item.append(index)
        bindChoice(item, () => go(chapter.index, true))
        list.append(item)
      }
      if (!results.length) {
        const empty = create('div', 'guide-empty', '没有匹配章节。试试「悬浮」或「圆角」。')
        const clear = create('du-button', null, '清空搜索')
        clear.setAttribute('size', 'small')
        clear.onclick = () => filter('')
        empty.append(clear)
        list.append(empty)
      }
      list.scrollTop = scroll
      activate()
    }
    function activate() {
      for (const el of list.querySelectorAll('[data-chapter]')) {
        const on = Number(el.dataset.chapter) === current
        selectChoice(el, on)
        if (on) el.setAttribute('aria-current', 'page')
        else el.removeAttribute('aria-current')
      }
    }
    function filter(value) {
      query = String(value ?? '')
      if (search.value !== query) search.value = query
      renderList()
      list.scrollTop = 0
      if (chapters.length) go(queryKey() ? (matches()[0]?.index ?? current) : current, true)
    }
    function go(index, jump = false, top = 0) {
      const chapter = chapters[index]
      if (!chapter) return
      current = index
      activate()
      heading.textContent = chapter.title
      find('#guide-number').textContent = String(index + 1).padStart(2, '0')
      body.replaceChildren()
      if (mode === 'source') {
        body.append(create('pre', 'guide-raw', chapter.source.trimEnd()))
      } else {
        body.append(safeMarkdown(chapter.body))
        enhance(body, catalog, onCopy, onSample)
        const sample = demo(chapter.demo)
        if (sample) body.querySelector('p')?.after(sample)
      }
      const key = queryKey()
      if (key.length > 0) {
        highlight(body, key)
        highlight(heading, key)
      }
      footer.replaceChildren()
      const visible = matches()
      const position = visible.indexOf(chapter)
      for (const step of [-1, 1]) {
        const neighbor = visible[position + step]
        if (!neighbor) continue
        const button = create(
          'button',
          step < 0 ? 'guide-prev' : 'guide-next',
          step < 0 ? '←  ' + neighbor.heading : neighbor.heading + '  →',
        )
        button.onclick = () => go(neighbor.index, true)
        footer.append(button)
      }
      scroller.scrollTop = top
      cancelAnimationFrame(scrollFrame)
      scrollFrame = requestAnimationFrame(() => {
        if (disposed) return
        scroller.scrollTop = top
        const selected = list.querySelector('[aria-current="page"]')
        selected?.scrollIntoView({ block: 'nearest' })
        if (jump && key && !heading.querySelector('mark'))
          body.querySelector('mark')?.scrollIntoView({ block: 'center' })
      })
    }
    function openLink(e) {
      const a = e.target.closest('[data-chapter-link]')
      if (!a) return
      e.preventDefault()
      let ref = a.dataset.chapterLink
      try {
        ref = decodeURIComponent(ref)
      } catch {
        return
      }
      const chosen = chapters.find((p) => p.heading.replace(/\s+/g, '-') === ref)
      if (chosen) {
        if (queryKey()) {
          query = ''
          search.value = ''
          renderList()
        }
        go(chosen.index)
      }
    }
    body.onclick = openLink
    body.onkeydown = (e) => {
      if (e.key === 'Enter') openLink(e)
    }
    search.value = query
    switcher.value = mode
    search.addEventListener('update:value', (e) => filter(e.detail))
    switcher.addEventListener('update:value', (e) => {
      mode = e.detail
      go(current, true)
    })
    document.addEventListener(
      'keydown',
      (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
          e.preventDefault()
          const input = search.shadowRoot?.querySelector('input')
          input?.focus()
          input?.select()
        }
        if (e.key === 'Escape' && query) filter('')
        if (e.key === 'Enter' && e.composedPath().includes(search) && matches().length)
          go(matches()[0].index, true)
      },
      { signal: controller.signal },
    )
    full.onclick = () => onCopy(doc)
    chapterCopy.onclick = () => {
      if (chapters[current]) onCopy(chapters[current].source.trimEnd() + '\n')
    }
    async function loadDocument(first) {
      const id = ++version
      const top = first ? memory.scroll : scroller.scrollTop
      const rail = first ? memory.rail : list.scrollTop
      reload.disabled = true
      full.disabled = chapterCopy.disabled = true
      view.dataset.guideReady = 'loading'
      try {
        const response = await fetch('../DESIGN.md', { cache: 'no-store', signal: controller.signal })
        if (!response.ok) throw Error('DESIGN.md')
        const text = (await response.text()).replace(/\r\n?/g, '\n')
        if (disposed || id !== version) return
        if (!text.trim()) throw Error('Empty guide')
        doc = text
        chapters = chaptersOf(doc)
        renderList()
        list.scrollTop = rail
        go(Math.min(current, chapters.length - 1), false, top)
        view.dataset.guideReady = 'true'
        full.disabled = chapterCopy.disabled = false
        if (!first) idockUI.toast.success('设计规范已更新', { duration: 1100 })
      } catch (err) {
        if (disposed || id !== version) return
        view.dataset.guideReady = 'error'
        body.textContent = '无法打开 DESIGN.md，请检查项目根目录中的文件，再点击右上角刷新。'
        footer.replaceChildren()
        console.error('Guide load failed', err)
      } finally {
        if (!disposed && id === version) reload.disabled = false
      }
    }
    reload.onclick = () => loadDocument(false)
    loadDocument(true)
    return () => {
      if (chapters.length)
        Object.assign(memory, {
          chapter: current,
          query,
          mode,
          scroll: scroller.scrollTop,
          rail: list.scrollTop,
        })
      disposed = true
      controller.abort()
      cancelAnimationFrame(scrollFrame)
      delete view.dataset.guideReady
    }
  }
})()
