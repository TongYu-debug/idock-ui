# idock 桌面实测记录

使用 macOS 上的 Electron 40.10.2，在 1280 × 820 逻辑像素的独立窗口中加载离线组件。测试使用默认浅色主题和普通性能模式，系统减少动态效果未开启。自动测试通过渲染进程触发指针事件、点击和表单操作，不移动系统鼠标。以下是本次窗口测量值，组件在其他父容器内的宽高可变。

## 结果

- 48 个组件的样式文本、原型方法和观察属性均有对应测试基准。61 条 CSS 动画与过渡声明包含过渡子属性和取消过渡的声明，不能据此推断独立动画数量。
- 实际检测到组件自身的全部 14 组 CSS 关键帧和设备页的两组离场动画。另测了顶栏、卡片的指针反馈以及双向视图切换。
- 所有示例均挂载成功。检查的命名插槽均已挂载，示例区域未检测到横向溢出，两个面板的关闭按钮和亮度滑块有可见尺寸。6 张设备图均能解码，MiSans 和图标字体正常加载。
- 测试对象是 idock 的 Mac 桌面应用。Windows 渲染与真实硬件通信未验证。

## 指针与页面交互

| 位置 | 实际触发及结果 |
| --- | --- |
| 顶栏 | 轨道高 44px。五项光斑宽依次为 112、98、84、112、112px，模糊半径均为 30px。对应项目依次变化 |
| 按压与移出 | 光斑按下后为 `rgb(149, 149, 149)`，变换包含 `scale(1.5)`。指针移出后光效层目标不透明度回到 0 |
| 平铺卡片 | 键盘卡片宽约 386.66px、高 400px。指针移至横向 80% 位置时放大至 1.02 倍，绕 Y 轴转动约 1.2°。移出后缩放与旋转复位 |
| 色点 | 悬浮切换到黑色键盘，移出恢复。锁定后保留一个解锁入口，解锁后恢复两个色点。切换为沉浸视图后改用悬浮色盘 |
| 视图切换 | 平铺到沉浸、沉浸到平铺均测到 420ms 动画。沉浸卡片常态 162 × 175px |
| 控件 | 复选框和开关能切换。滑块由 65 更新至 75。进度条跟随滑块更新至 100 并切换到成功状态。分段选择器、胶囊选项均可切换 |
| 目录与主题 | 组件检索、499 个图标、205 个样式变量均可用。在桌面主题页切换深色和浅色后可返回设备页 |

## 捕获到的 CSS 动画

通过文档及组件 Shadow DOM 的动画列表读取。时长取自 `Animation.effect.getTiming()`。同名关键帧可以有不同的实例时长，加载图标在开关内会覆盖持续时间。表中每个名字保留一次实际观测值。

| 所属组件或页面 | 关键帧名 | 本次时长 |
| --- | --- | ---: |
| 设备页 | `connect-device-slide-out-up-ec3b62cc` | 200ms |
| du-loading-icon | `du-loading-icon-rotate` | 900ms |
| du-loading-icon | `du-loading-icon-dash` | 900ms |
| du-floating-panel | `du-floating-panel-appear` | 300ms |
| du-floating-panel | `du-floating-panel-exit` | 300ms |
| du-overlay | `du-overlay-backdrop-appear` | 300ms |
| du-overlay | `du-overlay-backdrop-exit` | 300ms |
| du-popup | `du-popup-content-appear` | 300ms |
| du-popup | `du-popup-content-exit` | 300ms |
| du-overlay | `du-overlay-content-appear` | 300ms |
| du-overlay | `du-overlay-content-exit` | 300ms |
| du-segmented-button | `du-segmented-marker-appear` | 300ms |
| du-coachmark | `du-coachmark-appear` | 300ms |
| du-coachmark | `du-coachmark-exit` | 300ms |
| du-menu | `du-menu-enter` | 120ms |
| 设备页 | `connect-device-slide-out-left-ec3b62cc` | 200ms |

## 组件示例尺寸

记录每个示例中首个目标标签的布局盒，取 `offsetWidth` 与 `offsetHeight` 的整数值。弹层在打开时测量。配置组件、主题作用域和跟随光效不使用独立可见的布局盒。

| 组件 | 示例尺寸或渲染位置 |
| --- | --- |
| `du-icon` | 32 × 32px |
| `du-loading-icon` | 36 × 36px |
| `du-toast-icon` | 24 × 24px |
| `du-switch` | 40 × 20px |
| `du-checkbox` | 72 × 18px |
| `du-layout` | 340 × 24px |
| `du-scroll-area` | 280 × 138px |
| `du-scroll-lrc` | 320 × 40px |
| `du-floating-panel` | 420 × 144px |
| `du-popper-mutually-exclusive` | 182 × 40px |
| `du-overlay` | 1280 × 740px |
| `du-popup` | 500 × 196px |
| `du-popup-panel` | 320 × 260px |
| `du-card` | 530 × 144px |
| `du-card-group` | 530 × 102px |
| `du-glow-effect` | 绘制在独立的光效层上，已检测指针移入后出现 |
| `du-capsule-layout` | 300 × 40px |
| `du-capsule-choice` | 280 × 40px |
| `du-capsule-button` | 104 × 40px |
| `du-capsule-drag-tip` | 833 × 40px |
| `du-segmented-button` | 208 × 40px |
| `du-tabbar` | 140 × 40px |
| `du-action-icon` | 44 × 44px |
| `du-selection-chip` | 44 × 40px |
| `du-filter-chip` | 50 × 28px |
| `du-chip-group` | 153 × 40px |
| `du-toast` | 142 × 48px |
| `du-progress` | 388 × 6px |
| `du-slider` | 511 × 36px |
| `du-color-balls` | 302 × 266px |
| `du-tag` | 40 × 28px |
| `du-button` | 52 × 40px |
| `du-input` | 300 × 40px |
| `du-input-number` | 180 × 40px |
| `du-select` | 300 × 40px |
| `du-text-selector` | 68 × 28px |
| `du-coachmark` | 78 × 40px |
| `du-menu` | 78 × 40px |
| `du-menu-item` | 168 × 40px |
| `du-device-card` | 380 × 400px |
| `du-performance-card` | 530 × 278px |
| `du-performance-card-item` | 482 × 86px |
| `du-cloud-card` | 272 × 180px |
| `du-brand-badge` | 62 × 28px |
| `du-css-page` | 样式作用于子元素 |
| `du-css-config` | 样式作用于子元素 |
| `du-css-default-config` | 提供配置，不绘制布局盒 |
| `du-design-demo-card` | 118 × 80px |

## idock 设计规范页

使用独立测试窗口访问顶栏新增的第五项「设计规范」。下面的检查在 Electron 40.10.2 完成，数据来自 `DESIGN.md` 和本地组件库。

| 验收项 | 桌面测试结果 |
| --- | --- |
| 顶栏跟随 | 第五项命中 guide，光斑宽 112px，模糊半径 30px，移出后透明度回到 0 |
| 标准窗口 | 1280 × 820、浅色，遍历 15 章，正文区域、演示区和栏标题无横向溢出 |
| 最小窗口 | 1100 × 660、深色，遍历 15 章，顶栏按钮互不遮挡。表格、正文和最后一章原文无横向溢出 |
| 交互示例 | 第 01 章切换键盘配色和动效，第 06 章两种导航可见，第 07 章锁定再解锁色点，第 08 章开关能禁用亮度滑块 |
| 阅读与定位 | 搜索 segmented-topbar 定位第 06 章并高亮，空结果可清空。切换 Markdown 和阅读视图，点开 Switch 示例后返回原章节 |
| 速查 | 48 个组件入口与 205 个变量入口均已渲染，刷新后仍能读到变量表。测试进程不写入系统剪贴板 |

## 复测方法

安装依赖后运行 `npm test` 检查发布文件、声明及 DOM 交互。运行 `npm run test:desktop` 打开独立测试窗口。桌面脚本会逐项切换示例并打印实际测量值，运行期间应保持窗口可见。测试结束后窗口自行关闭。源文件索引见 [INDEX.md](readable/INDEX.md)，逐项声明见 [MOTION.md](MOTION.md)。
