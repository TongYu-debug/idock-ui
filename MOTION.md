# idock 组件样式与动画

本表记录 idock UI 的组件样式、属性与动画基准。运行 npm run compare 将当前组件的样式与方法摘要、观察属性和关键帧逐项对照 motion.json。

声明只统计组件本身。嵌套效果记在对应子组件下，光效、弹层和视图变换另有桌面交互测试。实际效果还会受到父级尺寸、参数、主题和指针类型的影响。

| 标签 | 样式基准 | 直接过渡或动画声明数 | 关键帧 | 样式中涉及的状态 |
| --- | --- | ---: | --- | --- |
| du-icon | `4f0d7ce7` | 0 | — | — |
| du-loading-icon | `dae54c5e` | 2 | du-loading-icon-rotate、du-loading-icon-dash | — |
| du-toast-icon | `0dafbb38` | 0 | — | — |
| du-switch | `1318d5bf` | 4 | — | hover、focus、disabled、checked |
| du-checkbox | `99494a26` | 1 | — | hover、active、focus、disabled、checked |
| du-layout | `6524c12b` | 0 | — | disabled |
| du-scroll-area | `18bf39d1` | 1 | — | disabled |
| du-scroll-lrc | `65d612fc` | 3 | — | hover、focus、disabled |
| du-floating-panel | `e844487f` | 2 | du-floating-panel-appear、du-floating-panel-exit | disabled、appear、closing、open |
| du-popper-mutually-exclusive | `a8ddb7d5` | 0 | — | — |
| du-overlay | `93dfe7e5` | 5 | du-overlay-backdrop-appear、du-overlay-backdrop-exit、du-overlay-content-appear、du-overlay-content-exit | disabled、appear、closing |
| du-popup | `80f07378` | 2 | du-popup-content-appear、du-popup-content-exit | active、focus、appear、closing、open |
| du-popup-panel | `12141b95` | 0 | — | focus、closing、open |
| du-card | `a01e5ead` | 0 | — | disabled |
| du-card-group | `05dcfb04` | 0 | — | disabled |
| du-glow-effect | `a8ddb7d5` | 0 | — | — |
| du-capsule-layout | `7b1ead8e` | 2 | — | hover、active、disabled |
| du-capsule-choice | `ceeef4ef` | 0 | — | hover、active、disabled |
| du-capsule-button | `ed1d6217` | 0 | — | hover、active、disabled |
| du-capsule-drag-tip | `d23efe26` | 0 | — | — |
| du-segmented-button | `c035f273` | 10 | du-segmented-marker-appear | hover、active、focus、disabled、selected、appear、readonly |
| du-tabbar | `7474366c` | 1 | — | — |
| du-action-icon | `cd20d22d` | 0 | — | — |
| du-selection-chip | `497d43e9` | 1 | — | hover、focus、disabled、selected |
| du-filter-chip | `5b4f57b6` | 1 | — | hover、focus、disabled、selected |
| du-chip-group | `f87425d6` | 0 | — | — |
| du-toast | `2dfb3735` | 0 | — | focus |
| du-progress | `69e9a167` | 1 | — | — |
| du-slider | `def04eae` | 3 | — | active、focus、disabled |
| du-color-balls | `d34ea2f1` | 0 | — | hover、focus、disabled |
| du-tag | `2ae17815` | 2 | — | hover、active、focus、disabled、appear |
| du-button | `27355f7e` | 2 | — | hover、active、focus、disabled、selected |
| du-input | `73cac992` | 1 | — | hover、active、focus、disabled |
| du-input-number | `bc8d69ff` | 0 | — | focus、disabled |
| du-select | `56d39443` | 1 | — | hover、active、focus、disabled、open |
| du-text-selector | `a6e6686f` | 0 | — | focus、open |
| du-coachmark | `869b546f` | 2 | du-coachmark-appear、du-coachmark-exit | closing |
| du-menu | `fabbd228` | 1 | du-menu-enter | disabled |
| du-menu-item | `454b014c` | 1 | — | hover、active、focus、selected |
| du-device-card | `2348e766` | 9 | — | hover |
| du-performance-card | `d32f69f7` | 0 | — | — |
| du-performance-card-item | `1c574a1c` | 0 | — | hover |
| du-cloud-card | `148a03d4` | 3 | — | hover、active、focus |
| du-brand-badge | `80be429f` | 0 | — | — |
| du-css-page | `3f16309c` | 0 | — | — |
| du-css-config | `999855b0` | 0 | — | — |
| du-css-default-config | `9d17dfd0` | 0 | — | — |
| du-design-demo-card | `394fecf5` | 0 | — | — |

逐项声明与摘要保存在 motion.json。重新运行 npm run compare 可复核。
