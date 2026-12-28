# idock UI

idock 桌面设计系统。Electron 客户端把设备示例、组件库、图标、样式变量与 [设计规范](DESIGN.md) 放在同一窗口。所有界面资源从本地加载。

- **48 个组件**，采用 Lit 自定义元素，保留 `du-` 标签前缀。提供原生、Vue 3、React 三种接入方式。
- **499 个图标**，包含 16 个 idock 品牌与设备操作图标。**205 个样式变量**，覆盖浅色和深色主题。
- **15 章设计规范**，可以在客户端搜索、操作示例、跳到组件、复制变量和 Markdown 原文。

| 目标 | 文件或目录 | 包含内容 |
| --- | --- | --- |
| 设计规范 | [DESIGN.md](DESIGN.md) | 客户端顶栏「设计规范」共用的 Markdown，含 15 章、4 处交互演示、48 个组件与 205 个变量 |
| 离线接入 | `ui/` | 组件脚本、CSS、框架适配、图标与 MiSans 字体 |
| 定位实现 | [readable/INDEX.md](readable/INDEX.md) | 48 个组件的样式、类、渲染方法和框架适配行号 |
| 查看接口 | [API.md](API.md) 和 [catalog.json](catalog.json) | 导出名、标签、属性映射、事件、受控设置及 205 个 CSS 变量名 |
| 样式与动画 | [MOTION.md](MOTION.md) 和 [motion.json](motion.json) | 每个标签的样式、观察属性、状态、动画声明和关键帧对照 |
| 实测记录 | [DESKTOP-CHECK.md](DESKTOP-CHECK.md) | 在桌面上触发的动画、时长、控件尺寸和验收范围 |
| 本地资源 | [assets.json](assets.json) | 路径、字节数和 SHA-256 校验值 |
| 运行示例 | `desktop/` | idock Electron 客户端，含设备卡片、交互示例、图标和样式检索 |

## 打开桌面查看器

在项目目录用 Node.js 22 或 24 及 npm 安装依赖，首次安装需下载对应系统的 Electron。

```sh
npm ci
npm start
```

依赖安装完成后，Windows 可使用 `Launch.cmd`，macOS 可使用 `Launch.command`。查看器通过本地协议读取资源，不启动 HTTP 服务，也不连接硬件或 idock 账号。idock Keys、idock Mouse 和 idock Audio 均为演示设备。

- 在顶栏依次划过五个项目，按住、松开并移出。光斑会跟随最近的项目，并按项目宽度调整。最小化、最大化和关闭按钮使用独立的悬浮提示。
- 在“设备示例”页，悬浮于卡片可观察倾斜、阴影和缩放。划过色点预览配色，移出回到原色，点击锁定，再次点击解锁。通过右上角两个视图按钮切换沉浸和平铺。在沉浸视图将鼠标移到卡片的色点上展开色盘。
- 点击设备卡片查看组件用法。每个示例的“样式与动画”都能展开，列出 CSS 状态及动画声明。点击右上角的重置图标可重新挂载当前示例。在“分段按钮”中可以同时试用顶栏的跟随光效和选中胶囊。
- 组件库支持按中文名、导出名及标签搜索。可以复制示例代码、查看最近的事件值和 JS 属性名。
- 点击任一图标可复制标签。点击样式变量可复制 `var()` 写法。将鼠标移至右上角衣服图标可查看提示。点击后可以切换浅色、深色或跟随系统，按 Esc 或点左上角返回。

## 在客户端阅读设计规范

在顶栏点击「设计规范」打开 [DESIGN.md](DESIGN.md)。文档区分发布值、桌面实测、项目约定和扩展建议。第 05 至 10 章介绍布局、悬浮、卡片、表单、浮层和动画。第 11 章提供键盘设置的画板坐标和实现示例，最后三章用于查组件、查变量和逐项验收。

- 按 ⌘F 或 Ctrl+F 搜索。左侧列出匹配章节，正文高亮关键词。Esc 清空搜索。第 01、06、07、08 章包含真实组件，可以切换配色、滑过顶栏、锁定色点或调整背光。
- 阅读模式下点击组件标签进入对应示例，点击变量名复制 `var(...)`。再次点顶栏「设计规范」会保留本次运行中的章节、滚动位置、搜索词与阅读模式。
- 顶部可以切换「阅读」和「Markdown」，复制本章。代码块可以单独复制，左栏底部可以复制全文。编辑项目根目录的 `DESIGN.md` 后点击右上角刷新，或重新进入该页。
- 源码运行时读取项目中的文件。Mac 上的 idock 应用优先读取与应用并排的 `idock-ui/DESIGN.md`，应用移走后使用内置副本。阅读器只加载本地资源，文档不会执行内嵌代码。
- 阅读器使用 `desktop/vendor/` 内的 Marked 17.0.6 与 DOMPurify 3.4.12，许可文件保存在同目录。章节按二级标题自动拆分。演示由 `desktop/guide.js` 中的本地模板提供。

## 接入 Electron

将 `ui/` 放进渲染进程可访问的静态资源目录。`desktop/main.cjs` 演示了如何配置应用内本地协议。组件在 Shadow DOM 内部会用 `fetch` 读取图标 CSS，因此协议需要支持同源读取样式、字体和脚本。

先加载主样式和经典脚本。离线脚本用 `document.currentScript.src` 定位同层资源，需作为独立的普通外部脚本加载，避免改为内联脚本或 ESM 导入。

```html
<link rel="stylesheet" href="./ui/idock-ui.css">
<script src="./ui/idock-ui.global.js"></script>
```

主脚本会自动注册标签。以下用法可放入渲染页面。

```html
<du-switch id="backlight" checked></du-switch>
<du-slider id="brightness" min="0" max="100" value="65" unit="%" show-value></du-slider>
<du-button variant="primary">应用</du-button>
<du-icon name="icon-keyboard_linear" size="24"></du-icon>
```

在渲染进程的外部 JS 中绑定交互，原生控件的值可从自定义事件的 `detail` 读取。

```js
const backlight = document.querySelector('#backlight')
const brightness = document.querySelector('#brightness')
backlight.addEventListener('update:checked', event => {
  brightness.disabled = !event.detail
})
function setTheme(theme) {
  document.documentElement.dataset.duTheme = theme
  document.documentElement.setAttribute('theme-mode', theme)
}
setTheme('light')
```

### Vue 3

在主脚本之后、项目入口之前引入 `ui/vue/idock-ui.vue.js`。注册函数返回按名称索引的组件对象。下面是单文件组件用法。

```vue
<script setup>
import * as Vue from 'vue'
const { Switch: DuSwitch, Slider: DuSlider } = window.idockUI.registerVueComponent(Vue)
const enabled = Vue.ref(true)
const level = Vue.ref(65)
</script>

<template>
  <DuSwitch v-model:checked="enabled" />
  <DuSlider v-model:value="level" :min="0" :max="100" :disabled="!enabled" unit="%" :show-value="true" />
</template>
```

Vue 适配层将 `event.detail` 直接传给监听函数。开关和滑块等控件默认受控，需要回写新值。希望它们管理自身状态时可以显式传 `:passive="false"`。

### React

在主脚本之后、项目入口之前引入 `ui/react/idock-ui.react.js`。React 回调接收原始事件对象。

```jsx
import * as React from 'react'
const { Switch: DuSwitch } = window.idockUI.registerReactComponent(React)

export default function Lighting() {
  const [checked, setChecked] = React.useState(true)
  return <DuSwitch checked={checked}
    onUpdateChecked={event => setChecked(event.detail)} />
}
```

## 顶栏、卡片与页面动画

### 顶栏

普通分段选择器会显示选中标记。桌面顶栏通过 `marker="hidden"` 隐藏标记，通过 `container-glow-flow="item"` 让光斑跟随各项。下面保留了桌面顶栏的布局类。复用时同时加载 `desktop/client-layout.css`，并确保可点击区域在 Electron 中使用 `-webkit-app-region: no-drag`。

```html
<du-segmented-button id="nav" data-v-c66c9cd5
  class="app-header__action-group app-header__primary-group"
  layout="hug" value="" marker="hidden" selectable="false"
  glow-mode="follow" container-glow-mode="segmented-topbar" container-glow-flow="item">
  <span value="devices"><du-icon name="icon-device_linear" size="20" decorative></du-icon><span>设备示例</span></span>
  <span value="components"><du-icon name="icon-grid_linear" size="20" decorative></du-icon><span>组件库</span></span>
</du-segmented-button>
```

在外部脚本中监听 `click`，通过 `event.detail.value` 读取项目名。顶栏图标按钮内部也使用分段按钮。查看器采用普通性能模式的跟随光效，客户端在性能模式下可以使用静态光效并关闭部分卡片变换。

### 设备卡片

`du-device-card` 负责背景、描边、旋转、缩放和光效。客户端将图片和名称放在同一父容器下的兄弟内容层。将 `interaction-target="parent"` 传给组件后，父容器会收到变换变量。内容层使用 `--du-device-card-transform` 和 `--du-device-card-transform-transition` 与背景同步。只放一个空标签会看到没有设备图片的底板。

`desktop/client-layout.css` 定义顶栏、卡片和设备布局。这些规则依赖 `data-v-` 属性。复制设备示例时一并带上该样式表、补充布局 `desktop/device.css` 和 `desktop/devices/` 图片目录，并根据项目路径调整图片地址。`desktop/home.js` 中的 `deviceCard()` 提供示例结构，`bindDevice()` 负责色点和图片联动。复制到禁止内联脚本的项目时，应将示例中的脚本放入渲染进程的外部 JS 文件。

### 页面动画

`desktop/client-flip.js` 实现平铺与沉浸视图之间的切换。它在布局变化前后测量卡片及内容的位置，再对图片和文本进行补偿。`desktop/client-transition.js` 包含动画管理器与入场参数。`desktop/client-route.css` 含设备页离场和主题页布局样式。这些资源的摘要见 `assets.json`。

查看器使用本地数据组织页面。卡片入场按公式 `t²(3−2t)` 改写，单卡 500ms，间隔 100ms。设备页跳转到卡片示例时使用向上切换，跳转到主题页时使用向左切换，时间均为 200ms。系统启用减少动态效果时，查看器跳过这些页面级动画和视图过渡。

以下参数来自发布文件中的默认实现，主题和使用方可覆盖部分变量。

| 组件 | 默认行为 |
| --- | --- |
| 顶栏光效 | 模糊半径 30px，按下时光斑缩放 1.5 倍，释放后复位，移出时用 180ms 淡出 |
| 视图切换 | 420ms，`cubic-bezier(0.43, 0.77, 0.16, 1)`。沉浸卡片由 162 × 175px 悬浮放大到 200 × 216px，宽高过渡为 250ms |
| 配色 | 平铺色点在 180ms 内淡入，图片位移和透明度使用 `--du-duration` 和 `cubic-bezier(.25, .8, .25, 1)` |
| `du-device-card` | 支持指针效果的普通卡片在悬停时缩放到 1.02，横纵轴旋转各约 ±2°，透视距离 900px。跟随时采用 100ms 线性过渡，移出后用 360ms 的 `cubic-bezier(0.2, 0.8, 0.2, 1)` 复位 |
| `du-segmented-button` | 选中标记的位置、宽度与圆角按 `cubic-bezier(0.2, 0.8, 0.2, 1)` 过渡，默认 300ms |
| `du-switch` | 滑块的 left 和轨道背景色由 `--du-duration` 控制，默认 300ms，缓动为 ease |
| `du-popup` | 开启 appear 时，内容从上方 4% 的偏移淡入，离开时反向移动，默认 300ms |
| `du-slider` | 轨道按压与手柄缩放使用 `--du-slider-press-duration`，默认 300ms |

## 品牌资产与开发

| 用途 | 入口 |
| --- | --- |
| 应用图标与单色标识 | `desktop/brand/` |
| 设备名称、颜色与交互 | `desktop/home.js` |
| 可重复生成的矢量设备图 | `scripts/devices.cjs` 和 `desktop/devices/` |
| 图标、字形、组件库 | `ui/iconfont/` 与 `ui/idock-ui.global.js` |
| 本地资源清单 | `assets.json` |

`npm run build:mac` 使用本机 Electron 打包，在 `dist/` 生成临时签名的 `idock-ui.app`，用于本地验证。将应用放在与项目目录同一层时可直接刷新编辑中的手册。打包脚本不会覆盖已有应用。

这是内部使用的界面参考工程，包含基于现有编译组件定制的本地版本。第三方组件、依赖、字体和通用图标的权利归各自权利人，相关许可与声明随文件保留。项目没有连接硬件、账号或固件服务。设备图由本仓库的绘制脚本生成。

## 复核

| 命令 | 用途 |
| --- | --- |
| `npm run brand:check` | 检查品牌名、标识图标、设备图与文档 |
| `npm run verify` | 核对本地文件摘要、图标与接口索引 |
| `npm run assets:devices` | 根据绘制脚本重新生成六份设备 SVG |
| `npm run build:local` | 在修改组件或资产后重建资源清单、格式化副本与接口索引 |
| `npm run compare` | 核对组件样式、类、属性及动效基准。确认行为变更后用 `node scripts/compare-styles.cjs --write` 更新基准 |
| `npm run check:guide` | 核对目录、内部链接、示例、组件名称与主题变量 |
| `npm test` | 检查静态资源、Markdown、全部示例及 React、Vue 绑定 |
| `npm run test:desktop` | 运行可见的 Electron 测试窗口，检查导航悬浮、配色、动画、主题与布局后退出 |

实测条件和测量结果参见 [DESKTOP-CHECK.md](DESKTOP-CHECK.md)。
