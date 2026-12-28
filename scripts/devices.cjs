'use strict'
// Parametric device illustrations for idock. Every colorway shares its geometry.
const fs = require('node:fs')
const path = require('node:path')
const dir = path.join(__dirname, '../desktop/devices')
const mark = fs.readFileSync(path.join(dir, '../brand/mark.svg'), 'utf8').match(/<path d="([^"]+)"/)[1]
const stamp = (x, y, w, color) =>
  `<path d="${mark}" transform="translate(${x} ${y}) scale(${w / 24})" fill="${color}"/>`
const gradient = (id, colors, horizontal = false) =>
  `<linearGradient id="${id}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${colors.map((c, i) => `<stop offset="${Math.round((100 * i) / (colors.length - 1))}%" stop-color="${c}"/>`).join('')}</linearGradient>`
const rect = (x, y, w, h, r, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const paint = (id) => 'url(#' + id + ')'
function save(file, title, w, h, defs, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>idock ${title}</title>
<defs>
<filter id="soft" x="-40%" y="-40%" width="180%" height="210%"><feGaussianBlur stdDeviation="5"/></filter>
${defs}
</defs>
${body}
</svg>\n`
  fs.writeFileSync(path.join(dir, file + '.svg'), svg.replace(/[ \t]+$/gm, ''))
}
function keyboard(dark) {
  const frame = dark ? ['#666c78', '#40434c', '#212531'] : ['#ffffff', '#e2e8f4', '#b8c3d6']
  const keys = dark
    ? ['#515765', '#404650', '#363d49', '#323a45', '#292f3a', '#222630']
    : ['#fbfdff', '#edf3ff', '#dbe8ff', '#b9d2fd', '#8cb4f7', '#78a6f1']
  const ink = dark ? '#e2ebfd' : '#38445c'
  const rows = [
    'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 del',
    '~ 1 2 3 4 5 6 7 8 9 0 - = back:2 ins',
    'tab:1.5 Q W E R T Y U I O P [ ] |:1.5 home',
    'caps:1.75 A S D F G H J K L ; &apos; enter:2.25 pg↑',
    'shift:2.25 Z X C V B N M , . / shift:1.75 ↑ pg↓',
    'ctrl:1.25 fn:1.25 alt:1.25 idock:6.25 alt fn ctrl ← ↓ →',
  ]
  const base = dark ? '#141720' : '#7386a3'
  let defs =
    gradient('rim', frame) +
    gradient('well', dark ? ['#17191e', '#090d12'] : ['#a5b4cc', '#6788b8']) +
    gradient('knob', ['#8f9bad', '#fbfeff', '#758399', '#d8e4f3', '#667188'], true)
  let body =
    rect(21, 26, 690, 270, 18, '#162440', 'opacity=".19" filter="url(#soft)"') +
    rect(15, 13, 703, 277, 15, base) +
    rect(15, 9, 703, 276, 15, paint('rim'), 'stroke="#92a0b3" stroke-width="1"') +
    rect(24, 17, 685, 258, 9, paint('well'))
  for (const [row, labels] of rows.entries()) {
    defs += gradient('keys' + row, [
      row === 0 && !dark ? '#ffffff' : keys[row],
      keys[row],
      dark ? '#242b35' : row < 3 ? '#c4d4ee' : '#6794e0',
    ])
    let x = 28,
      y = 21 + row * 42
    for (const [j, item] of labels.split(' ').entries()) {
      const [label, units = '1'] = item.split(':')
      let w = 42 * Number(units) - 3
      if (row === 0 && j > 0 && (j - 1) % 4 === 0) x += 10
      if (row === 0 && j === 13) w = 44
      const accent = label === 'esc' || label === 'enter'
      const face = accent ? (dark ? '#62dfdd' : '#376ee0') : paint('keys' + row)
      const text = accent ? (dark ? '#153031' : '#f8fbff') : ink
      body +=
        '\n' +
        rect(x, y + 1, w, 40, 5, dark ? '#14171f' : '#536989') +
        rect(x, y, w, 38, 5, face, 'stroke="#142036" stroke-opacity=".33" stroke-width=".6"') +
        rect(x + 2, y + 0.9, w - 4, 32.5, 4, face, 'stroke="#fff" stroke-opacity=".34" stroke-width="1"') +
        `<text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="600" font-size="${label === 'idock' ? 14 : label.length > 1 ? 9 : 11}" letter-spacing="${label === 'idock' ? -0.3 : 0}" fill="${text}">${label}</text>`
      x += w + 3
    }
  }
  body += `<circle cx="680" cy="40" r="21" fill="${base}"/><circle cx="680" cy="39" r="20" fill="url(#knob)"/><circle cx="680" cy="38" r="16.5" fill="url(#rim)"/><path d="M680 24v6" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`
  save(dark ? 'keyboard-black' : 'keyboard', 'Keys', 732, 309, defs, body)
}
function mouse(red) {
  const side = red ? '#7f1d35' : '#808fa6',
    bodyColor = red ? '#ef4667' : '#fcfdff'
  const defs =
    gradient('edge', red ? ['#820f37', '#c5284d', '#841432'] : ['#a9bad4', '#ecf1fb', '#94a3b6'], true) +
    gradient('wheel', ['#191f2d', '#485265', '#252d3e'], true) +
    `<radialGradient id="shell" cx="38%" cy="38%" r="66%"><stop stop-color="${red ? '#ff8597' : '#ffffff'}"/><stop offset=".6" stop-color="${bodyColor}"/><stop offset=".9" stop-color="${red ? '#c92448' : '#dce4f2'}"/><stop offset="1" stop-color="${red ? '#a20f39' : '#90a1bb'}"/></radialGradient>`
  const outline =
    'M150 16C226 16 252 53 247 135C242 205 272 256 255 330C242 385 198 411 150 411C92 411 48 384 42 324C36 270 57 208 51 140C44 60 78 16 150 16Z'
  let body = `<path d="${outline}" transform="translate(0 11)" opacity=".28" fill="#303b51" filter="url(#soft)"/>
 <path d="${outline}" transform="translate(0 5)" fill="url(#edge)"/>
 <path d="${outline}" fill="url(#shell)" stroke="${side}" stroke-width="1.1"/>
 <path d="M50 126Q46 78 69 54M45 313Q46 360 88 389" fill="none" stroke="#fff" stroke-opacity=".44" stroke-width="2"/>
 <path d="M150 16V172M52 162Q150 209 246 162" fill="none" stroke="${side}" stroke-width="2.6"/>
 <path d="M154 18V165M54 166Q150 213 244 166" fill="none" stroke="#fff" stroke-opacity=".45"/>
 <path d="M150 48Q179 44 174 114L167 170Q150 194 133 170L126 114Q121 44 150 48" fill="url(#edge)"/>
 ${rect(134, 55, 32, 74, 15, '#121a29')}${rect(137, 57, 26, 67, 12, paint('wheel'))}
 ${Array.from({ length: 12 }, (_, i) => `<path d="M139 ${62 + i * 5}h22" stroke="#fff" stroke-opacity=".25" stroke-width="1.4"/>`).join('')}
 ${rect(141, 142, 18, 26, 8, side)}${rect(144, 146, 12, 16, 5, bodyColor)}
 ${rect(45, 137, 8, 39, 4, side)}${rect(45, 181, 8, 41, 4, side)}
 ${rect(146, 215, 8, 18, 4, red ? '#ffe3c3' : '#5f96eb')}
 ${stamp(126, 309, 48, red ? '#ffdeeb' : '#889bb8')}`
  save(red ? 'mouse-red' : 'mouse', 'Mouse', 300, 443, defs, body)
}
function headset(dark) {
  const main = dark ? '#353945' : '#eff4ff',
    pad = dark ? '#161923' : '#8eb1f5',
    rim = dark ? '#171a23' : '#99a9c3',
    accent = dark ? '#e0b878' : '#5e8ee5'
  const defs =
    gradient('strap', [rim, main, dark ? '#616673' : '#fff', main, rim], true) +
    gradient('cup', [main, dark ? '#525562' : '#fff', main, rim], true) +
    gradient(
      'pad',
      [dark ? '#151720' : '#597ac0', pad, dark ? '#383d4b' : '#c4dbfd', pad, dark ? '#13161f' : '#799be9'],
      true,
    ) +
    gradient('joint', [rim, accent, dark ? '#f7dcaa' : '#f8fcff', accent, rim], true)
  let body = `<ellipse cx="240" cy="444" rx="146" ry="11" fill="${rim}" opacity=".25" filter="url(#soft)"/>
 <g fill="none" stroke-linecap="round">
 <path d="M63 268C27 -24 453 -24 417 268" stroke="${rim}" stroke-width="48"/>
 <path d="M63 268C27 -24 453 -24 417 268" stroke="url(#strap)" stroke-width="44"/>
 <path d="M85 170C132 29 348 29 395 170" stroke="url(#pad)" stroke-width="27"/>
 <path d="M59 171C103 -31 377 -31 421 171" stroke="white" stroke-opacity=".46" stroke-width="2"/>
 </g>`
  for (const right of [false, true]) {
    body += `<g transform="${right ? 'translate(480 0) scale(-1 1)' : ''}"><g transform="rotate(-18 107 320)">
    ${rect(105, 221, 77, 214, 37, paint('pad'), 'stroke="' + rim + '" stroke-width="1"')}
    ${rect(99, 229, 33, 198, 15, paint('strap'))}
    ${rect(45, 213, 69, 218, 34, paint('cup'), 'stroke="' + rim + '" stroke-width="2"')}
    ${rect(29, 227, 65, 189, 32, paint('joint'))}
    ${rect(26, 232, 64, 179, 31, paint('cup'))}
    ${rect(40, 156, 37, 109, 11, paint('strap'), 'stroke="' + rim + '" stroke-width="2"')}
    ${rect(39, 188, 39, 9, 3, paint('joint'))}
    <circle cx="58" cy="302" r="25" fill="none" stroke="${rim}" stroke-width="1.5"/>
    ${stamp(41, 285, 34, accent)}
    ${right ? '' : rect(53, 374, 9, 17, 4, accent)}
    </g></g>`
  }
  save(dark ? 'headset-black' : 'headset', 'Audio', 480, 474, defs, body)
}
fs.mkdirSync(dir, { recursive: true })
for (const alternate of [false, true]) {
  keyboard(alternate)
  mouse(alternate)
  headset(alternate)
}
