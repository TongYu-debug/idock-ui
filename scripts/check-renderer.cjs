'use strict'
// The same assertions run in jsdom and in Electron, on this inspector only.
module.exports = async function checkRenderer(w) {
  const doc = w.document
  const $ = (s) => doc.querySelector(s)
  const count = (s) => doc.querySelectorAll(s).length
  const assert = (condition, message) => {
    if (!condition) throw Error(message)
  }
  const wait = (n) => new Promise((resolve) => w.setTimeout(resolve, n))
  const ready = async (condition, reason) => {
    for (let i = 0; i < 220; i++) {
      if (condition()) return
      await wait(12)
    }
    throw Error(reason)
  }
  await ready(() => doc.documentElement.dataset.ready, 'Inspector startup')
  const catalog = await (await w.fetch('../catalog.json')).json()
  const motion = await (await w.fetch('../motion.json')).json()
  const hasPaint = typeof doc.getAnimations === 'function'
  const played = {},
    trans = new Set(),
    sizes = {},
    visibility = []
  // CSS animations in a shadow tree are scoped to that root in Chromium.
  function readAnimations(scope) {
    const animations = scope.getAnimations
      ? scope.getAnimations()
      : [...scope.children].flatMap((el) => el.getAnimations({ subtree: true }))
    for (const animation of animations) {
      if (animation.animationName) played[animation.animationName] = animation.effect.getTiming().duration
      if (animation.transitionProperty) trans.add(animation.transitionProperty)
    }
    for (const child of scope.querySelectorAll('*')) {
      if (child.shadowRoot) readAnimations(child.shadowRoot)
    }
  }
  const sample = async (pause = 36) => {
    if (!hasPaint) return
    await wait(pause)
    readAnimations(doc)
  }
  const navigate = async (name) => {
    const nav = $('#nav')
    await nav.updateComplete
    const button = nav.shadowRoot.querySelector('[data-value="' + name + '"]')
    assert(button, 'Navigation item ' + name)
    button.click()
    await ready(() => $('#view').classList.contains(name), 'Navigation ' + name)
  }
  assert(
    $('.idock-wordmark')?.textContent === 'idock' && $('#logo du-icon').name === 'icon-idock-mark',
    'idock header',
  )
  assert(
    [...doc.querySelectorAll('.device-card-name')].every((n) => n.textContent.startsWith('idock ')),
    'Device naming',
  )
  assert(count('.devices-grid du-device-card') === 3, 'Device cards')
  assert(typeof w.idockUI.registerVueComponent === 'function', 'Vue adapter')
  assert(typeof w.idockUI.registerReactComponent === 'function', 'React adapter')
  $('.device-card-shell').click()
  assert(count('[data-component]') === 48, 'Incomplete menu')
  if (hasPaint) {
    await sample(64)
    await wait(220)
  }
  let tested = 0
  for (const c of catalog.components) {
    const tag = w.customElements.get(c.tag)
    assert(tag, 'Missing custom element ' + c.tag)
    $('[data-component="' + c.name + '"]').click()
    const el = $('#stage ' + c.tag)
    assert(el instanceof tag, 'Missing example ' + c.tag)
    await el.updateComplete
    if (c.name === 'BrandBadge')
      assert(el.shadowRoot.querySelector('svg text')?.textContent === 'idock', 'idock badge')
    if (hasPaint && c.name === 'SegmentedButton') {
      await new Promise((resolve) => w.requestAnimationFrame(() => w.requestAnimationFrame(resolve)))
      readAnimations(doc)
    }
    await wait(28)
    assert($('#detail pre').textContent.includes('<' + c.tag), 'Snippet ' + c.tag)
    assert($('#detail [data-motion]').dataset.motion === c.tag, 'Motion index ' + c.tag)
    if (hasPaint) {
      const area = $('#stage')
      const measure = (el) => [el.offsetWidth, el.offsetHeight].join('x')
      sizes[c.name] = measure(el)
      if (
        !['GlowEffect', 'CssPage', 'CssConfig', 'CssDefaultConfig'].includes(c.name) &&
        !$('#open-layer') &&
        (!el.offsetWidth || !el.offsetHeight)
      ) {
        visibility.push([c.name, 'empty sample'])
      }
      for (const field of area.querySelectorAll('[slot]')) {
        if (!field.assignedSlot) visibility.push([c.name, 'unassigned slot', field.slot])
      }
      if (c.name === 'GlowEffect') {
        // The menu uses scrollIntoView. A queued scroll intentionally dismisses the glow.
        // Let layout and its scroll events settle before simulating pointer entry.
        const frame = () => new Promise((done) => w.requestAnimationFrame(done))
        await frame()
        await frame()
        const target = el.parentElement
        const bounds = target.getBoundingClientRect()
        const point = (type) =>
          target.dispatchEvent(
            new w.PointerEvent(type, {
              pointerType: 'mouse',
              clientX: bounds.x + 36,
              clientY: bounds.y + 24,
            }),
          )
        const glowing = () =>
          [...doc.querySelectorAll('[data-du-glow-effect][data-mode="device-card"]')].some(
            (overlay) => Number(overlay.style.opacity) > 0,
          )
        point('pointerenter')
        await frame()
        assert(glowing(), 'Pointer glow preview')
        $('#library-list').dispatchEvent(new w.Event('scroll'))
        await frame()
        assert(!glowing(), 'Glow dismissed during scroll')
        point('pointermove')
        await frame()
        assert(glowing(), 'Glow restored after scrolling')
        point('pointerleave')
        await frame()
        assert(!glowing(), 'Glow cleared on leave')
      }
      if (c.name === 'Card' || c.name === 'CardGroup') {
        for (const child of area.querySelectorAll('du-card')) {
          if (child.offsetHeight < 60) visibility.push([c.name, 'card too short', measure(child)])
        }
      }
      if (area.scrollWidth > area.clientWidth + 1)
        visibility.push([c.name, 'overflow', area.scrollWidth, area.clientWidth])
      if (['SegmentedButton', 'LoadingIcon'].includes(c.name)) await sample(16)
      if (['Coachmark', 'Menu'].includes(c.name)) {
        el.show()
        await sample()
        assert(el.open, 'Preview ' + c.name)
        await wait(310)
        el.hide()
        await sample()
        assert(!el.open, 'Dismiss ' + c.name)
      }
    }
    if (c.name === 'SegmentedButton') {
      const options = $('#stage du-segmented-button[marker=capsule]')
      options.shadowRoot.querySelector('[data-value="high"]').click()
      await options.updateComplete
      await sample()
      assert(options.value === 'high', 'Segmented selection')
    }
    if (c.name === 'CapsuleChoice') {
      const pair = doc.querySelectorAll('#stage du-capsule-choice')
      pair[1].click()
      await sample()
      assert(pair[1].active && pair[1].hoverGlow && !pair[0].active, 'Capsule selection')
    }
    if (c.name === 'Checkbox') {
      const input = el.shadowRoot.querySelector('button,input,[role=checkbox]')
      assert(input, 'Checkbox control')
      input.click()
      await el.updateComplete
      await sample()
      assert(!el.checked, 'Checkbox change')
    }
    if (c.name === 'Switch') {
      const button = el.shadowRoot.querySelector('button')
      assert(el.checked, 'Initial switch')
      button.click()
      await el.updateComplete
      await sample()
      assert(!el.checked && $('#last-event').textContent.includes('false'), 'Switch change')
    }
    if (c.name === 'Progress') {
      const input = $('#stage du-slider').shadowRoot.querySelector('input')
      input.value = '100'
      input.dispatchEvent(new w.Event('input', { bubbles: true, composed: true }))
      await el.updateComplete
      await sample()
      assert(el.value === 100 && el.status === 'success', 'Linked progress')
    }
    if (c.name === 'Slider') {
      const range = el.shadowRoot.querySelector('input')
      assert(el.value === 65, 'Initial slider')
      range.value = '75'
      range.dispatchEvent(new w.Event('input', { bubbles: true, composed: true }))
      await el.updateComplete
      assert(el.value === 75 && $('#last-event').textContent.includes('75'), 'Slider input')
    }
    if ($('#open-layer')) {
      const close = $('#dismiss-layer')
      $('#open-layer').click()
      await el.updateComplete
      assert(el.open, 'Open ' + c.name)
      if (hasPaint) {
        await sample(65)
        sizes[c.name] = [el.offsetWidth, el.offsetHeight].join('x')
        if (close && (!close.offsetWidth || !close.offsetHeight)) visibility.push([c.name, 'dismiss control'])
        if (c.name === 'FloatingPanel' || c.name === 'PopupPanel') {
          const bounds = el.getBoundingClientRect()
          const track = el.querySelector('du-slider').getBoundingClientRect()
          if (
            track.width < 1 ||
            track.height < 1 ||
            track.bottom > bounds.bottom + 1 ||
            track.right > bounds.right + 1
          )
            visibility.push([c.name, 'slider outside panel'])
        }
        if (c.name === 'PopupPanel') {
          const content = el.querySelector('du-card')
          const btn = el.querySelector('#dismiss-layer')
          const bounds = el.getBoundingClientRect()
          if (content.offsetHeight < 80 || btn.getBoundingClientRect().bottom > bounds.bottom + 1)
            visibility.push([
              'PopupPanel',
              content.offsetWidth,
              content.offsetHeight,
              btn.offsetTop,
              bounds.height,
            ])
        }
        await wait(310)
      }
      if (close) close.click()
      await ready(() => !el.open, 'Dismiss ' + c.name)
      if (hasPaint) {
        await sample(60)
        await wait(300)
      }
    }
    tested++
  }
  const search = $('#filter').shadowRoot.querySelector('input')
  search.value = 'du-slider'
  search.dispatchEvent(new w.Event('input', { bubbles: true, composed: true }))
  assert(count('[data-component]') === 1 && $('[data-component="Slider"]'), 'Filter')
  await navigate('icons')
  assert(count('[data-icon]') === 499, 'Glyph count')
  assert(count('[data-icon^="icon-idock-"]') === 16, 'idock symbol inventory')
  const icon = $('[data-icon] du-icon')
  await icon.updateComplete
  assert(icon.querySelector('i.iconfont'), 'Icon renderer')
  await navigate('tokens')
  assert(count('[data-token]') === 205, 'Token count')
  const openGuide = async () => {
    await navigate('guide')
    await ready(() => $('#view').dataset.guideReady === 'true', 'Cannot load DESIGN.md')
  }
  const jump = async (i) => {
    const button = $('#guide-toc [data-chapter="' + i + '"]')
    assert(button, 'Chapter missing ' + i)
    button.click()
    await button.updateComplete
    assert(
      button.active && $('#guide-heading').textContent === button.getAttribute('choice-title'),
      'Chapter selection ' + i,
    )
  }
  const mode = async (key) => {
    const switcher = $('#guide-mode')
    await switcher.updateComplete
    switcher.shadowRoot.querySelector('[data-value="' + key + '"]').click()
    await switcher.updateComplete
    assert(switcher.value === key, 'Reading mode ' + key)
  }
  await openGuide()
  const chapterCount = count('#guide-toc [data-chapter]')
  assert(chapterCount === 15 && $('#guide-heading').textContent === '设计语言', 'Missing chapters')
  const sampleColors = $('.guide-demo du-segmented-button')
  await sampleColors.updateComplete
  sampleColors.shadowRoot.querySelector('[data-value=black]').click()
  assert($('.guide-image img').getAttribute('src') === 'devices/keyboard-black.svg', 'Guide color preview')
  const sampleSwitch = $('.guide-example du-switch')
  await sampleSwitch.updateComplete
  const prev = sampleSwitch.checked
  sampleSwitch.shadowRoot.querySelector('button').click()
  await sampleSwitch.updateComplete
  assert($('.guide-sample du-device-card').hoverScale === !prev, 'Motion preview')
  const box = $('#guide-search')
  await box.updateComplete
  const findText = (value) => {
    const field = box.shadowRoot.querySelector('input')
    field.value = value
    field.dispatchEvent(new w.Event('input', { bubbles: true, composed: true }))
  }
  findText('导航与悬浮')
  assert($('#guide-heading mark')?.textContent === '导航与悬浮', 'Heading search priority')
  findText('segmented-topbar')
  assert(
    $('#guide-heading').textContent === '导航与悬浮' &&
      $('#guide-body mark') &&
      count('.guide-comparison') === 2,
    'Text search',
  )
  findText('no-such-chapter-xyz')
  assert($('.guide-empty'), 'Empty search')
  $('.guide-empty du-button').click()
  assert(count('#guide-toc [data-chapter]') === 15, 'Reset search')
  for (let i = 0; i < chapterCount; i++) {
    await jump(i)
    if (hasPaint) await wait(22)
    assert($('#guide-body').textContent.length > 150, 'Missing content ' + i)
    assert(
      !$('#guide-body script, #guide-body iframe, #guide-body object, #guide-body a[href]'),
      'Unexpected embedded content',
    )
    if (hasPaint) {
      for (const item of doc.querySelectorAll(
        '.guide-scroll, .guide-top, #guide-body, .guide-demo, #guide-heading',
      )) {
        if (item.scrollWidth > item.clientWidth + 1)
          visibility.push(['DESIGN.md', i + 1, item.className || item.id, item.scrollWidth, item.clientWidth])
      }
    }
    if (i === 6) {
      const color = $('.guide-demo [data-color="1"]')
      assert(color, 'Device card in manual')
      color.click()
      assert(count('.guide-demo [data-color]') === 1, 'Device color lock')
      $('.guide-demo [data-color]').click()
      assert(count('.guide-demo [data-color]') === 2, 'Device color release')
    }
    if (i === 7) {
      const sw = $('.guide-demo du-switch')
      await sw.updateComplete
      sw.shadowRoot.querySelector('button').click()
      assert($('.guide-demo du-slider').disabled, 'Guide switch / slider binding')
    }
    if (i === 12) assert(count('#guide-body [data-example-link]') === 48, 'Component reference')
    if (i === 13)
      assert(count('#guide-body [data-variable]') === 205 && count('.guide-color') > 30, 'Variable reference')
  }
  await jump(12)
  await mode('source')
  assert($('.guide-raw').textContent.startsWith('## 13 组件速查') && !$('#guide-body table'), 'Source mode')
  await mode('read')
  $('#guide-body [data-example-link="Switch"]').click()
  assert($('#stage du-switch'), 'Guide to component')
  await openGuide()
  assert($('#guide-heading').textContent === '组件速查', 'Reading position')
  await jump(13)
  $('#guide-reload').click()
  assert($('#view').dataset.guideReady === 'loading', 'Guide refresh started')
  await ready(() => $('#view').dataset.guideReady === 'true', 'Guide refresh')
  assert(count('#guide-body [data-variable]') === 205, 'Reloaded variables')
  $('#guide-body [data-variable="--du-bg-b1"]').click()
  $('#guide-copy').click()
  $('#guide-copy-all').click()
  await jump(0)
  await mode('source')
  assert($('.guide-raw').textContent.startsWith('# idock 桌面设计规范'), 'Document header')
  await mode('read')
  $('#guide-body [data-chapter-link^="07-"]').click()
  assert($('#guide-heading').textContent === '设备卡片', 'Chapter link')
  await jump(0)
  await navigate('devices')
  const utility = $('#utility')
  await utility.updateComplete
  utility.shadowRoot.querySelector('[data-value="theme"]').click()
  await ready(() => $('#appearance-options'), 'Theme route')
  const picker = $('#appearance-options')
  await picker.updateComplete
  if (hasPaint) {
    await sample(65)
    await wait(225)
    const themePreview = $('.theme-preview-cards')
    const rect = themePreview.getBoundingClientRect()
    const tabs = picker.getBoundingClientRect()
    assert(rect.width > 0 && tabs.height > 0 && tabs.bottom <= rect.top, 'Theme positioning')
  }
  for (const mode of ['dark', 'light']) {
    picker.shadowRoot.querySelector('[data-value="' + mode + '"]').click()
    await picker.updateComplete
    assert(doc.documentElement.dataset.duTheme === mode, 'Theme ' + mode)
  }
  $('#back').click()
  assert(count('.devices-grid du-device-card') === 3, 'Return to gallery')
  const missing = hasPaint ? motion.flatMap((c) => c.keyframes).filter((name) => !(name in played)) : []
  const paints = hasPaint ? { played, missing, transitions: [...trans], sizes, visibility } : {}
  return {
    ...paints,
    mounted: tested,
    guideChapters: chapterCount,
    icons: catalog.icons,
    tokens: catalog.tokens.length,
    switch: false,
    slider: 75,
  }
}
