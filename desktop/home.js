'use strict'
const devices = [
  {
    image: 'keyboard',
    name: 'idock Keys',
    kind: '机械键盘',
    colors: [
      ['keyboard', '冰蓝', 'ice-blue'],
      ['keyboard-black', '岩黑', 'black'],
    ],
  },
  {
    image: 'mouse',
    name: 'idock Mouse',
    kind: '无线鼠标',
    colors: [
      ['mouse', '白色', 'white'],
      ['mouse-red', '浆果红', 'red'],
    ],
  },
  {
    image: 'headset',
    name: 'idock Audio',
    kind: '无线耳机',
    colors: [
      ['headset', '白蓝', 'white-blue'],
      ['headset-black', '黑金', 'black-golden'],
    ],
  },
]
let homeView = 'grid'
const lockedColors = new Map()
function deviceCard(device) {
  const { image, name, kind, colors } = device
  const index = lockedColors.get(image) ?? 0
  const images = colors
    .map(
      (
        [file, label],
        i,
      ) => `<div class="device-card-img-slide${i === index ? ' is-active' : ''}" data-v-69efa718>
        <img data-v-69efa718 src="devices/${file}.svg" alt="${name} ${label}" draggable="false" ${i === index ? 'data-home-flip-part="device-image"' : ''}>
      </div>`,
    )
    .join('\n      ')
  return `<article class="device-list__card device-card-shell" data-v-d41ab2fb data-v-eb699a46 data-home-card-key="${image}">
  <du-device-card class="device-card" data-v-eb699a46 type="card" glow-mode="follow" interaction-target="parent"></du-device-card>
  <section class="device-card-content" data-v-eb699a46>
    <div class="device-card-body" data-v-eb699a46>
      <div class="device-card-img" data-v-69efa718>
        <div class="device-card-img-viewport" data-v-69efa718>
          <div class="device-card-img-track" data-v-69efa718 style="--slide-count:${colors.length};width:${colors.length * 100}%;transform:translateX(-${(100 * index) / colors.length}%)">
            ${images}
          </div>
        </div>
      </div>
      <div class="device-card-main" data-v-69efa718>
        <div class="device-card-switch-wrapper" data-v-69efa718>
          ${colorControls(device)}
        </div>
        <div class="device-card-info" data-v-2f5534d2>
          <div class="device-card-name" data-v-2f5534d2>${name}</div>
          <div class="device-card-status" data-v-2f5534d2>
            <span data-home-flip-part="connection-text" data-home-flip-text>${kind} · ${colors[index][1]}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</article>`
}
function colorControls(device, immersive = false) {
  const { colors, image } = device
  const current = lockedColors.get(image)
  const choices = colors
    .map(([, label, css], i) => {
      if (!immersive && current !== undefined && i !== current) return ''
      const swatch = `<div data-v-69efa718><button type="button" data-v-69efa718 class="color-${css}${immersive && i === current ? ' is-active' : ''}" data-color="${i}" aria-pressed="${current === i}" aria-label="${label}"></button></div>`
      if (immersive) return swatch
      const locked = current !== undefined
      return `<du-coachmark content="${locked ? '点击解锁' : '点击锁定'}" placement="top-center" trigger="hover" tone="light" offset="8" ${locked ? '' : 'show-delay="200"'}>${swatch}</du-coachmark>`
    })
    .join('')
  const list = `<nav class="device-card-switch${immersive ? ' device-card-switch--immersive' : ''}" data-v-69efa718>${choices}</nav>`
  if (!immersive) return list
  return `<du-coachmark data-v-69efa718 class="device-card-color-coachmark" placement="top-center" trigger="hover" tone="light" parent="" offset="0">
  <button slot="reference" type="button" class="device-card-switch-trigger" data-v-69efa718 aria-label="颜色"><span class="color-${colors[current ?? 0][2]}" data-v-69efa718></span></button>
  ${list}
  </du-coachmark>`
}
function bindDevice(shell, device) {
  const track = shell.querySelector('.device-card-img-track')
  const host = shell.querySelector('.device-card-switch-wrapper')
  const status = shell.querySelector('[data-home-flip-text]')
  const immersive = () => shell.classList.contains('is-immersive')
  const locked = () => lockedColors.get(device.image) ?? 0
  function paint(index) {
    track.style.transform = `translateX(-${(100 * index) / device.colors.length}%)`
    ;[...track.children].forEach((slide, i) => {
      slide.classList.toggle('is-active', i === index)
      const img = slide.querySelector('img')
      if (i === index) img.dataset.homeFlipPart = 'device-image'
      else delete img.dataset.homeFlipPart
    })
    status.textContent = immersive() ? device.name : device.kind + ' · ' + device.colors[index][1]
  }
  function redraw(rebuild = true) {
    if (rebuild) host.innerHTML = colorControls(device, immersive())
    const swatches = host.querySelector('.device-card-switch')
    swatches.onmouseleave = () => paint(locked())
    swatches.onfocusout = () => paint(locked())
    host.onclick = (e) => e.stopPropagation()
    for (const button of swatches.querySelectorAll('[data-color]')) {
      const i = Number(button.dataset.color)
      const target = button.parentElement
      target.onmouseenter = button.onfocus = () => paint(i)
      target.onclick = (e) => {
        e.stopPropagation()
        if (!immersive() && lockedColors.has(device.image)) lockedColors.delete(device.image)
        else lockedColors.set(device.image, i)
        if (!immersive()) redraw()
        else {
          for (const item of swatches.querySelectorAll('[data-color]')) {
            item.classList.toggle('is-active', item === button)
            item.setAttribute('aria-pressed', String(item === button))
          }
          host.querySelector('.device-card-switch-trigger span').className = 'color-' + device.colors[i][2]
          paint(i)
        }
      }
    }
    paint(locked())
  }
  requestAnimationFrame(() => {
    if (track.isConnected) track.classList.add('is-sliding')
  })
  redraw(false)
  return redraw
}
function homeEntrance(list, shells) {
  let frame = 0,
    start
  const clear = () => {
    cancelAnimationFrame(frame)
    list.removeAttribute('data-home-enter-phase')
    for (const el of shells) {
      el.removeAttribute('data-home-entering')
      el.classList.remove('is-home-entering')
      el.style.removeProperty('--home-enter-opacity')
      const card = el.querySelector('du-device-card')
      card.glowMode = 'follow'
      for (const style of ['hover-glow', 'hover-scale', 'hover-rotate']) card.removeAttribute(style)
    }
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return clear
  list.dataset.homeEnterPhase = 'playing'
  shells.forEach((el) => {
    el.dataset.homeEntering = ''
    el.classList.add('is-home-entering')
    el.style.setProperty('--home-enter-opacity', '0')
    const card = el.querySelector('du-device-card')
    card.glowMode = 'none'
    for (const style of ['hover-glow', 'hover-scale', 'hover-rotate']) card.setAttribute(style, 'false')
  })
  const tick = (now) => {
    if (!list.isConnected || document.hidden) {
      clear()
      return
    }
    start ??= now
    let done = true
    shells.forEach((el, i) => {
      const t = Math.max(0, Math.min(1, (now - start - i * 100) / 500))
      el.style.setProperty('--home-enter-opacity', String(t * t * (3 - 2 * t)))
      if (t !== 1) done = false
    })
    if (done) clear()
    else frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return clear
}
function renderDevices() {
  view.innerHTML = `<div class="connect-device-content connect-device-content--grid" data-v-d41ab2fb>
    <div class="connect-device-content__body" data-v-d41ab2fb>
      <div class="connect-device-content__toolbar home-view-toolbar" data-v-d41ab2fb data-v-f89073d9>
        <du-button class="home-view-toolbar__add-device" data-v-f89073d9 variant="secondary" id="catalog-link" icon="icon-grid_linear">全部 ${data.components.length} 个组件</du-button>
        <du-segmented-button id="view-type" class="connect-device-view-type home-view-toolbar__view-type" data-v-20ad58b3 data-v-f89073d9
           glow-mode="follow" layout="hug" value="${homeView}" marker="capsule" item-min-width="48px" item-glow-mode="segmented-icon" glow-effect-z-index="8" aria-label="设备展示视图">
          <span value="immersive" class="connect-device-view-type__option" data-v-20ad58b3 aria-label="沉浸视图" title="沉浸视图"><du-icon name="icon-immersion_linear" size="24" decorative></du-icon></span>
          <span value="grid" class="connect-device-view-type__option" data-v-20ad58b3 aria-label="平铺视图" title="平铺视图"><du-icon name="icon-grid_linear" size="24" decorative></du-icon></span>
        </du-segmented-button>
      </div>
      <div class="devices-grid device-list device-list--compact device-list--grid" data-v-d41ab2fb>${devices.map(deviceCard).join('')}</div>
      <div class="connect-device-content__footer connect-device-footer-tip" data-v-d41ab2fb data-v-2c87e81f>移入卡片预览配色，点击卡片查看组件用法</div>
    </div></div>`
  const root = $('.connect-device-content')
  const list = $('.devices-grid')
  const button = $('#view-type')
  let animations = [],
    busy = false,
    disposed = false
  const shells = [...list.querySelectorAll('article')]
  const redraw = shells.map((el, i) => {
    const device = devices[i]
    el.tabIndex = 0
    el.setAttribute('aria-label', device.name + ' 组件用法')
    el.onclick = () => {
      if (!busy) {
        currentDevice = device
        selected = 'DeviceCard'
        show('components', 'up')
      }
    }
    el.onkeydown = (e) => {
      if (e.target === el && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        el.click()
      }
    }
    return bindDevice(el, device)
  })
  function layout(mode) {
    homeView = mode
    const immersive = mode === 'immersive'
    for (const value of ['grid', 'immersive']) {
      root.classList.toggle('connect-device-content--' + value, mode === value)
      list.classList.toggle('device-list--' + value, mode === value)
    }
    shells.forEach((el, i) => {
      el.classList.toggle('is-immersive', immersive)
      el.querySelectorAll('.device-card-main,.device-card-img,.device-card-info').forEach((part) =>
        part.classList.toggle('is-immersive', immersive),
      )
      const card = el.querySelector('du-device-card')
      card.type = immersive ? 'container' : 'card'
      card.bgMode = immersive ? 'immersive' : 'follow-theme'
      if (immersive) card.setAttribute('hover-scale', 'false')
      else card.removeAttribute('hover-scale')
      if (immersive || el.querySelector('.device-card-color-coachmark')) redraw[i]()
    })
  }
  layout(homeView)
  const finishEntrance = homeEntrance(list, shells)
  $('#catalog-link').onclick = () => show('components')
  const finish = () => {
    animations.forEach((a) => a.cancel())
    animations = []
    busy = false
    button.readOnly = false
    root.classList.remove('connect-device-content--view-transitioning')
  }
  button.addEventListener('update:value', async (e) => {
    const next = e.detail
    if (busy || disposed || next === homeView || !['grid', 'immersive'].includes(next)) return
    finishEntrance()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      layout(next)
      return
    }
    try {
      await runHomeViewFlipSequence({
        prepare: () => {
          busy = true
          button.readOnly = true
          root.classList.add('connect-device-content--view-transitioning')
        },
        waitForLayout: () =>
          Promise.all(shells.map((el) => el.querySelector('du-device-card').updateComplete)),
        readFirstRects: () => collectHomeCardRects(list, { includeContent: true }),
        applyLayout: () => layout(next),
        startAnimation: (firstRects) => {
          const motion = playHomeCardFlip({ container: list, firstRects })
          animations = motion.animations
          return motion
        },
        shouldContinue: () => !disposed,
      })
    } finally {
      finish()
    }
  })
  dispose = () => {
    disposed = true
    finishEntrance()
    finish()
  }
}
