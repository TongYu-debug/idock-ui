'use strict'
// Only the samples and composition below are local. All du-* elements are registered by idock UI.
const choices = `
  <span value="low">低</span>
  <span value="medium">中</span>
  <span value="high">高</span>`
const options = `
  <span slot="option" value="1">默认配置</span>
  <span slot="option" value="2">办公配置</span>
  <span slot="option" value="3">自定义配置</span>`
const frequency = `<du-performance-card-item item-title="回报率" description="每秒向主机报告的次数">
  <du-segmented-button glow-mode="follow" item-glow-mode="auto" value="1000">
    <span value="500">500 Hz</span><span value="1000">1000 Hz</span>
  </du-segmented-button>
</du-performance-card-item>`
const light = `<du-performance-card-item item-title="背光" description="调整亮度">
  <div class="control-line"><du-switch checked></du-switch>
  <du-slider min="0" max="100" value="65" width="296" unit="%" show-value></du-slider></div>
</du-performance-card-item>`
const menu = `<du-menu>
  <du-button slot="trigger" variant="secondary">配置菜单</du-button>
  <du-menu-item value="new" icon="icon-add_surface">新建配置</du-menu-item>
  <du-menu-item value="copy" icon="icon-copy_linear">复制配置</du-menu-item>
</du-menu>`
const chips = `<du-selection-chip value="1" selected>标准</du-selection-chip>
  <du-selection-chip value="2">节能</du-selection-chip>
  <du-selection-chip value="3">高性能</du-selection-chip>`
const controls = `<du-button>确认</du-button> <du-button variant="secondary">取消</du-button>`
const layer = (tag, attrs, content) => `<du-button id="open-layer">打开预览</du-button>
<${tag} id="layer" ${attrs}>
  ${content}
</${tag}>`
const samples = {
  DeviceCard: [
    '设备卡片',
    () => deviceCard(currentDevice),
    '卡片负责背景、跟随光效和倾斜。设备图片和文字放在同级内容层，配色交互需要 home.js，布局需要 client-layout.css、device.css 和 devices 图片目录。',
  ],
  PerformanceCard: [
    '性能设置卡',
    `<du-performance-card card-title="设备设置">
  ${frequency}
  ${light}
</du-performance-card>`,
  ],
  PerformanceCardItem: [
    '性能设置项',
    `<du-performance-card card-title="灯光设置">
  ${light}
</du-performance-card>`,
  ],
  CloudCard: [
    '云端配置卡',
    '<du-cloud-card card-title="全键自定义" card-subtitle="idock Keys" description="深蓝灯效" like-num="12" collect-num="5"></du-cloud-card>',
  ],
  Card: [
    '通用卡片',
    '<du-card scrollable="false" card-title="灯光效果" description="调整键盘背光">\n  <du-switch slot="actions" checked></du-switch>\n  <du-slider label="亮度" show-value unit="%" value="70"></du-slider>\n</du-card>',
  ],
  CardGroup: [
    '卡片组',
    '<du-card-group>\n  <du-card scrollable="false" card-title="背光"><du-switch checked></du-switch></du-card>\n  <du-card scrollable="false" card-title="休眠"><du-switch></du-switch></du-card>\n</du-card-group>',
  ],
  Button: [
    '按钮',
    `<du-button>应用</du-button>
<du-button variant="secondary">取消</du-button>
<du-button variant="keyboard" selected>Alt</du-button>
<du-button loading>应用中</du-button>
<du-button disabled>已禁用</du-button>`,
  ],
  ActionIcon: ['图标按钮', '<du-action-icon name="icon-setup3_linear" label="设置"></du-action-icon>'],
  Switch: [
    '开关',
    '<du-switch checked></du-switch>\n<du-switch></du-switch>\n<du-switch loading checked></du-switch><du-switch checked disabled></du-switch>',
  ],
  Checkbox: [
    '复选框',
    '<du-checkbox checked>同步灯光</du-checkbox>\n<du-checkbox>开机启动</du-checkbox><du-checkbox indeterminate>部分选择</du-checkbox>',
  ],
  Slider: [
    '滑块',
    '<du-slider label="亮度" unit="%" min="0" max="100" step="5" value="65" width="360" show-value></du-slider>',
  ],
  ColorBalls: ['颜色选择器', '<du-color-balls value="#0053E2" show-presets></du-color-balls>'],
  Input: ['文本输入', '<du-input placeholder="配置名称" value="默认配置" clearable></du-input>'],
  InputNumber: ['数字输入', '<du-input-number min="0" max="100" step="5" value="60"></du-input-number>'],
  Select: [
    '下拉选择',
    `<du-select value="1" searchable>${options}
</du-select>`,
  ],
  TextSelector: [
    '文字选择器',
    `<du-text-selector value="2">${options}
</du-text-selector>`,
  ],
  SelectionChip: [
    '选择标签',
    `<du-chip-group>
  ${chips}
</du-chip-group>`,
  ],
  FilterChip: [
    '筛选标签',
    '<du-filter-chip selected value="blue">蓝色</du-filter-chip>\n<du-filter-chip value="red">红色</du-filter-chip>',
  ],
  ChipGroup: [
    '标签组',
    `<du-chip-group multiple>
  ${chips}
</du-chip-group>`,
  ],
  Tag: [
    '状态标签',
    '<du-tag>默认</du-tag>\n<du-tag variant="secondary" appearance="outline">自定义</du-tag>',
  ],
  SegmentedButton: [
    '分段按钮',
    `<div class="variants stacked">
<du-segmented-button layout="hug" value="" glow-mode="follow" marker="hidden" container-glow-mode="segmented-topbar" container-glow-flow="item" selectable="false">
  <span value="device"><du-icon name="icon-device_linear" size="20" decorative></du-icon><span>设备</span></span>
  <span value="config"><du-icon name="icon-setup3_linear" size="20" decorative></du-icon><span>配置管理</span></span>
</du-segmented-button>
<du-segmented-button value="medium" layout="hug" marker="capsule" appear glow-mode="follow" item-glow-mode="segmented-text">${choices}
</du-segmented-button>
</div>`,
  ],
  Tabbar: [
    '标签栏',
    `<du-tabbar glow-mode="follow" value="low" marker="anchor">${choices}
</du-tabbar>`,
  ],
  Menu: ['菜单', menu],
  MenuItem: [
    '菜单项',
    '<du-menu>\n  <du-menu-item variant="checkbox" checked value="lighting">显示灯光</du-menu-item>\n  <du-menu-item value="rename">重命名</du-menu-item>\n</du-menu>',
  ],
  CapsuleButton: [
    '胶囊按钮',
    '<du-capsule-button glow-mode="follow" hover-glow button-title="设备设置" icon="icon-setup3_linear"></du-capsule-button>',
  ],
  CapsuleChoice: [
    '胶囊选项',
    '<div class="choices"><du-capsule-choice type="gray" glow-mode="follow" hover-glow choice-title="默认配置" icon="icon-keyboard_linear" active></du-capsule-choice><du-capsule-choice type="gray" glow-mode="follow" choice-title="自定义配置" icon="icon-setup3_linear"></du-capsule-choice></div>',
  ],
  CapsuleLayout: ['胶囊容器', '<du-capsule-layout hover-glow>自定义按键</du-capsule-layout>'],
  CapsuleDragTip: ['拖放提示', '<du-capsule-drag-tip label="拖动到此处"></du-capsule-drag-tip>'],
  Popup: [
    '弹窗',
    layer(
      'du-popup',
      'popup-title="保存配置" size="500" appear blur-enabled closeable close-on-overlay',
      '保存当前设备的灯光设置？\n  <du-button slot="footer" id="dismiss-layer">确认</du-button>',
    ),
  ],
  PopupPanel: [
    '弹出面板',
    layer(
      'du-popup-panel',
      'width="320px" height="260px" placement="top-right" appear blur-enabled',
      `<du-card plain scrollable="false" card-title="快捷设置">
    <du-switch slot="actions" checked></du-switch>
    <du-slider label="亮度" value="60" width="auto" show-value unit="%"></du-slider>
  </du-card>
  <du-button id="dismiss-layer" style="float:right;margin-right:24px">完成</du-button>`,
    ),
  ],
  FloatingPanel: [
    '浮动面板',
    layer(
      'du-floating-panel',
      'appear scrollable="false" style="width:420px;height:144px" description="临时调整设备亮度"',
      `<du-button slot="actions" id="dismiss-layer" variant="secondary">完成</du-button>
  <div style="padding:12px 24px"><du-slider label="亮度" value="60" width="auto" show-value unit="%"></du-slider></div>`,
    ),
  ],
  Overlay: ['遮罩层', layer('du-overlay', 'blur-enabled appear', ''), '示例会在一秒后自动收起遮罩。'],
  PopperMutuallyExclusive: [
    '互斥浮层',
    `<du-popper-mutually-exclusive>
  ${menu}
  <du-select value="1">${options}</du-select>
</du-popper-mutually-exclusive>`,
  ],
  Coachmark: [
    '悬浮提示',
    '<du-coachmark content="更改设备配置" placement="top-center">\n  <du-button slot="reference" variant="secondary">悬停查看</du-button>\n</du-coachmark>',
  ],
  Toast: [
    '轻提示',
    '<du-toast type="success" message="已保存配置" duration="0"></du-toast><du-button data-toast variant="secondary">播放通知</du-button>',
    '全局提示也可通过 idockUI.toast.success("已保存配置") 触发。',
  ],
  Progress: [
    '进度条',
    '<div class="variants stacked"><du-progress value="64" max="100"></du-progress><du-slider min="0" max="100" value="64" width="388" show-value unit="%"></du-slider></div>',
  ],
  Icon: [
    '图标',
    '<du-icon name="icon-keyboard_linear" size="32"></du-icon>\n<du-icon name="icon-mouse_linear" size="32"></du-icon>\n<du-icon symbol="icon-setup3_linear" size="32"></du-icon>',
  ],
  LoadingIcon: [
    '加载动画',
    '<du-loading-icon size="36"></du-loading-icon><du-loading-icon size="14" variant="switch"></du-loading-icon>',
  ],
  ToastIcon: [
    '提示图标',
    '<du-toast-icon type="success"></du-toast-icon>\n<du-toast-icon type="error"></du-toast-icon>',
  ],
  BrandBadge: ['品牌标识', '<du-brand-badge></du-brand-badge>'],
  GlowEffect: [
    '跟随光效',
    '<div style="position:relative;width:260px;padding:36px;border-radius:16px;background:var(--du-bg-b2);text-align:center">\n  <du-glow-effect mode="device-card"></du-glow-effect>\n  移入鼠标\n</div>',
  ],
  Layout: [
    '布局容器',
    '<du-layout width="340" gap="12">\n  <du-icon slot="start" name="icon-keyboard_linear" size="24"></du-icon>\n  键盘背光\n  <du-switch slot="end" checked></du-switch>\n</du-layout>',
  ],
  ScrollArea: [
    '垂直滚动区',
    `<du-scroll-area style="display:block;height:138px;width:280px">
  ${Array.from({ length: 8 }, (_, i) => `<p>配置 ${String(i + 1).padStart(2, '0')}</p>`).join('\n  ')}
</du-scroll-area>`,
  ],
  ScrollLrc: [
    '横向滚动区',
    `<du-scroll-lrc style="display:block;width:320px" show-arrows>
  ${Array.from({ length: 8 }, (_, i) => `<du-button variant="secondary">配置 ${i + 1}</du-button>`).join('\n  ')}
</du-scroll-lrc>`,
  ],
  CssPage: ['页面主题', `<du-css-page>${controls}</du-css-page>`],
  CssConfig: [
    '局部主题',
    `<du-css-config theme="dark" isolated><div style="padding:24px;background:var(--du-bg-b1);border-radius:16px">${controls}</div></du-css-config>`,
  ],
  CssDefaultConfig: [
    '默认样式配置',
    `<du-css-default-config></du-css-default-config>
<du-css-config>${controls}</du-css-config>`,
    '配置元素本身没有可见界面，下方按钮使用配置提供的默认值。',
  ],
  DesignDemoCard: [
    '设计样例卡',
    '<du-design-demo-card heading="灯光设置" description="查看颜色与亮度" elevated></du-design-demo-card>',
  ],
}
const groups = [
  ['设备与卡片', 'DeviceCard PerformanceCard PerformanceCardItem CloudCard Card CardGroup'],
  [
    '输入与选择',
    'Button ActionIcon Switch Checkbox Slider ColorBalls Input InputNumber Select TextSelector SelectionChip FilterChip ChipGroup Tag',
  ],
  [
    '导航与操作',
    'SegmentedButton Tabbar Menu MenuItem CapsuleButton CapsuleChoice CapsuleLayout CapsuleDragTip',
  ],
  ['弹层与反馈', 'Popup PopupPanel FloatingPanel Overlay PopperMutuallyExclusive Coachmark Toast Progress'],
  ['图标与动效', 'Icon LoadingIcon ToastIcon BrandBadge GlowEffect'],
  ['布局与主题', 'Layout ScrollArea ScrollLrc CssPage CssConfig CssDefaultConfig DesignDemoCard'],
]
let currentDevice = devices[0]

const connectSlider = (root) => {
  const slider = root.querySelector('du-slider')
  root.querySelector('du-switch').addEventListener('update:checked', (e) => {
    slider.disabled = !e.detail
  })
}
const exampleSetup = {
  Card: connectSlider,
  PopupPanel: connectSlider,
  PerformanceCard: connectSlider,
  PerformanceCardItem: connectSlider,
  Progress: (root) => {
    const progress = root.querySelector('du-progress')
    root.querySelector('du-slider').addEventListener('update:value', (e) => {
      progress.value = e.detail
      progress.status = e.detail === 100 ? 'success' : 'normal'
    })
  },
  Button: (root) => {
    const keyboard = root.querySelector('du-button[variant="keyboard"]')
    keyboard.onclick = () => {
      keyboard.selected = !keyboard.selected
    }
  },
  Toast: (root) => {
    root.querySelector('[data-toast]').onclick = () => idockUI.toast.success('已保存配置')
  },
  CloudCard: (root) => {
    const card = root.querySelector('du-cloud-card')
    for (const type of ['like', 'collect']) {
      const key = type + 'Num'
      const initial = Number(card[key])
      card.addEventListener(type, () => {
        card[key] = card[key] === initial ? initial + 1 : initial
      })
    }
  },
  CapsuleChoice: (root) => {
    const choices = root.querySelectorAll('.choices du-capsule-choice')
    for (const el of choices) {
      el.tabIndex = 0
      el.setAttribute('role', 'button')
      el.setAttribute('aria-pressed', String(el.active))
      el.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          el.click()
        }
      }
      el.onclick = () =>
        choices.forEach((item) => {
          item.hoverGlow = item.active = item === el
          item.setAttribute('aria-pressed', String(item === el))
        })
    }
  },
}
