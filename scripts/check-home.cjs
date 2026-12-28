'use strict'
// Test DOM events inside the isolated test renderer. The system pointer is never moved.
module.exports = async function checkHome(w) {
  const doc = w.document
  const $ = (s) => doc.querySelector(s)
  const delay = (ms) => new Promise((resolve) => w.setTimeout(resolve, ms))
  const frames = () =>
    Promise.race([
      new Promise((resolve) => w.requestAnimationFrame(() => w.requestAnimationFrame(resolve))),
      delay(350),
    ])
  const report = {
    visibility: doc.visibilityState,
    reduced: w.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
  const assert = (x, label) => {
    if (!x) throw Error(label + ' ' + JSON.stringify(report))
  }
  const point = (el, name, rect, f = 0.5) => {
    el.dispatchEvent(
      new w.PointerEvent(name, {
        pointerType: 'mouse',
        button: 0,
        bubbles: false,
        clientX: rect.left + rect.width * f,
        clientY: rect.top + rect.height * 0.4,
      }),
    )
  }
  for (let i = 0; i < 200 && !doc.documentElement.dataset.ready; i++) await delay(20)
  await doc.fonts.ready
  await frames()
  const nav = $('#nav')
  const track = nav.shadowRoot.querySelector('[part=track]')
  const items = [...track.querySelectorAll('[part=item]')]
  const rootGlow = track.querySelector('du-glow-effect')
  report.header = { height: track.offsetHeight, items: items.length, follow: rootGlow?.mode }
  assert(
    items.length === 5 &&
      items.at(-1).dataset.value === 'guide' &&
      rootGlow?.mode === 'segmented-topbar' &&
      nav.containerGlowFlow === 'item',
    'Top bar',
  )
  for (let i = 0; i < items.length; i++) {
    const rect = items[i].getBoundingClientRect()
    point(track, i ? 'pointermove' : 'pointerenter', rect)
    await frames()
    const glow = $('[data-du-glow-effect][data-mode="segmented-topbar"]')
    report['hover' + i] = [
      glow?.style.opacity,
      glow?.firstElementChild?.style.filter,
      glow?.firstElementChild?.style.width,
      rootGlow.glowShapeFollower?.()?.dataset.value,
    ]
    assert(
      glow?.style.opacity === '1' && rootGlow.glowShapeFollower()?.dataset.value === items[i].dataset.value,
      'Hover',
    )
    assert(
      report['hover' + i][1] === 'blur(30px)' &&
        Math.abs(parseFloat(report['hover' + i][2]) - rect.width) < 1,
      'Wrong shape',
    )
    if (i === 0) {
      point(track, 'pointerdown', rect)
      await frames()
      report.pressed = [glow.firstElementChild?.style.background, glow.firstElementChild?.style.transform]
      assert(
        report.pressed[0] === 'rgb(149, 149, 149)' && report.pressed[1].includes('scale(1.5)'),
        'Glow press',
      )
      point(track, 'pointerup', rect)
      await frames()
    }
  }
  point(track, 'pointerleave', track.getBoundingClientRect())
  await delay(230)
  report.leave = $('[data-du-glow-effect][data-mode="segmented-topbar"]')?.style.opacity ?? 'removed'
  assert(report.leave !== '1', 'Glow remained visible')
  for (let i = 0; i < 120 && $('[data-home-entering]'); i++) await delay(20)
  const card = $('.device-card-shell')
  const rect = card.getBoundingClientRect()
  point(card, 'pointerenter', rect, 0.8)
  point(card, 'pointermove', rect, 0.8)
  await frames()
  report.card = [
    rect.width,
    rect.height,
    card.style.getPropertyValue('--du-device-card-scale'),
    card.style.getPropertyValue('--du-device-card-rotate-y'),
  ]
  const du = card.querySelector('du-device-card')
  report.pointer = [du.showHoverRotate, du.pendingPointer, du.animationFrame]
  point(card, 'pointerleave', rect, 0.8)
  if (w.matchMedia('(hover:hover) and (pointer:fine)').matches)
    assert(report.card[2] === '1.02' && parseFloat(report.card[3]) > 0, 'Card transform')
  assert(
    card.style.getPropertyValue('--du-device-card-rotate-y') === '0deg' &&
      card.style.getPropertyValue('--du-device-card-scale') === '1',
    'Pointer reset',
  )
  const color = card.querySelector('[data-color="1"]')
  color.parentElement.dispatchEvent(new w.MouseEvent('mouseenter'))
  await frames()
  assert(card.querySelector('.is-active img')?.src.endsWith('keyboard-black.svg'), 'Swatch preview')
  card.querySelector('.device-card-switch').dispatchEvent(new w.MouseEvent('mouseleave'))
  assert(card.querySelector('.is-active img')?.src.endsWith('/keyboard.svg'), 'Swatch revert')
  color.click()
  assert(
    card.querySelectorAll('[data-color]').length === 1 && card.querySelector('[data-color="1"]'),
    'Swatch lock',
  )
  card.querySelector('[data-color="1"]').click()
  assert(
    card.querySelectorAll('[data-color]').length === 2 &&
      card.querySelector('.is-active img')?.src.endsWith('/keyboard.svg'),
    'Swatch unlock',
  )
  const picker = $('#view-type')
  for (const mode of ['immersive', 'grid']) {
    picker.shadowRoot.querySelector('[data-value="' + mode + '"]').click()
    await frames()
    const running = card.getAnimations().find((a) => a.effect.getTiming().duration === 420)
    report[mode] = [
      running?.effect.getTiming().duration,
      card.offsetWidth,
      card.offsetHeight,
      card.querySelector('du-device-card').type,
    ]
    assert(
      (running || report.reduced) && card.classList.contains('is-immersive') === (mode === 'immersive'),
      'View flip',
    )
    await delay(480)
    assert(
      !!card.querySelector('.device-card-color-coachmark') === (mode === 'immersive'),
      'Color picker layout',
    )
  }
  return report
}
