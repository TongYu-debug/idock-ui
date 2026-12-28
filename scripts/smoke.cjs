'use strict'
const assert = require('node:assert/strict')
const checkRenderer = require('./check-renderer.cjs')
module.exports = async ({ win, run, loaded, errors }) => {
  let homeError
  try {
    const home = await run('(' + require('./check-home.cjs').toString() + ')(window)')
    console.log('Home interactions', home)
  } catch (error) {
    homeError = error
    console.error('Home interaction failed', error)
  }
  const result = await run('(' + checkRenderer.toString() + ')(window)')
  assert.equal(result.mounted, 48)
  const assets = await run(`(async()=>{
    const ok=await Promise.all(['400 14px MiSans','600 16px MiSans','400 24px iconfont'].map(async key=>(await document.fonts.load(key)).length>0))
    await document.fonts.ready
    await Promise.all([...document.images].map(i=>i.decode()))
    const card=document.querySelector('.device-card-shell')
    const bounds=card.getBoundingClientRect()
    const icon=getComputedStyle(document.querySelector('.brand du-icon i'),'::before').content
    const status={ok,images:document.images.length,width:bounds.width,height:bounds.height,icon}
    return status
  })()`)
  assert(assets.ok.every(Boolean), 'Fonts')
  assert.equal(assets.images, 6)
  assert(assets.width >= 324 && assets.height >= 395, 'Device layout')
  assert(assets.icon && !['normal', 'none', '""'].includes(assets.icon), 'Icon CSS')
  assert(loaded.has('ui/iconfont/iconfont.woff2'), 'Missing icon font')
  // Reopen the reader with the other theme at the minimum supported window size.
  win.setContentSize(1100, 660)
  const compact = await run(`(async()=>{
    const $=s=>document.querySelector(s)
    const delay=n=>new Promise(resolve=>setTimeout(resolve,n))
    const choose=async (s,value)=>{
      const host=$(s)
      await host.updateComplete
      host.shadowRoot.querySelector('[data-value="'+value+'"]').click()
    }
    await choose('#utility','theme')
    await choose('#appearance-options','dark')
    $('#back').click()
    await choose('#nav','guide')
    for(let i=0;i<120&&$('#view').dataset.guideReady!=='true';i++)await delay(16)
    await delay(80)
    const clip=[]
    const nav=$('#nav').shadowRoot.querySelector('[data-value=guide]').getBoundingClientRect()
    if(nav.right>$('.app-header__right').getBoundingClientRect().left)clip.push(['nav overlap'])
    for(const btn of document.querySelectorAll('#guide-toc [data-chapter]')){
      btn.click()
      await delay(22)
      for(const el of document.querySelectorAll('.guide-top,#guide-heading,.guide-scroll,#guide-body,.guide-demo,.guide-table')){
        if(el.scrollWidth>el.clientWidth+1)clip.push([btn.dataset.chapter,el.className||el.id,el.scrollWidth,el.clientWidth])
      }
    }
    await choose('#guide-mode','source')
    if(!$('.guide-raw')||$('.guide-scroll').scrollWidth>$('.guide-scroll').clientWidth+1)clip.push(['source'])
    return {size:[innerWidth,innerHeight],theme:document.documentElement.dataset.duTheme,chapters:document.querySelectorAll('#guide-toc [data-chapter]').length,clip}
  })()`)
  console.log('Compact reader', compact)
  assert.equal(compact.theme, 'dark')
  assert.equal(compact.chapters, 15)
  assert.deepEqual(compact.clip, [], 'Reader overflow')
  assert.deepEqual(errors, [])
  console.log('Renderer checks passed', result, assets)
  if (homeError) throw homeError
  assert.deepEqual(result.visibility, [], 'Example dimensions')
  assert.deepEqual(result.missing, [], 'Unplayed CSS keyframes')
}
