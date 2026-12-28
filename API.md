# idock UI 组件索引

这份表来自同一版本的 Vue 和 React 适配层。属性列使用 JavaScript 属性名。原生元素的 HTML 属性拼写以 Lit 声明为准。Vue 默认受控的组件可用对应的 v-model 参数同步。完整映射见 catalog.json。

| HTML 标签 | 框架导出名 | 属性 | 原生事件 | Vue 默认受控 |
| --- | --- | --- | --- | --- |
| `du-icon` | Icon | name, symbol, size, color, label, decorative | — | — |
| `du-loading-icon` | LoadingIcon | size, label, variant | — | — |
| `du-toast-icon` | ToastIcon | type | — | — |
| `du-switch` | Switch | testId, name, checked, disabled, readOnly, loading, passive | change, update:checked | 是 |
| `du-checkbox` | Checkbox | testId, name, checked, indeterminate, disabled, readOnly, value, passive | change, update:checked, update:indeterminate | 是 |
| `du-layout` | Layout | width, minWidth, maxWidth, height, minHeight, maxHeight, gap, textOverflow, overflowHelpInfo, lines, overflow, disabled | — | — |
| `du-scroll-area` | ScrollArea | autohide, hideDelay, scrollbarPadding, disabled | scroll | — |
| `du-scroll-lrc` | ScrollLrc | stepRatio, threshold, showArrows, trigger, hoverInterval, disabled | scroll | — |
| `du-floating-panel` | FloatingPanel | open, parent, zIndex, renderAt, appear, description, scrollable, disabled | — | — |
| `du-popper-mutually-exclusive` | PopperMutuallyExclusive | — | — | — |
| `du-overlay` | Overlay | blurEnabled, open, appear, closing, disabled, renderAt | — | — |
| `du-popup` | Popup | blurEnabled, testIds, open, appear, size, popupTitle, title, closeable, closeOnOverlay, parent, zIndex, renderAt, scrollable, passive | open-change, update:open, close, close-end | 是 |
| `du-popup-panel` | PopupPanel | blurEnabled, testIds, open, appear, placement, width, height, background, parent, zIndex, renderAt, passive, firmwareResult, firmwareUpgradeInfo | open-change, update:open, close, close-end | 是 |
| `du-card` | Card | cardTitle, title, description, heading, layout, plain, scrollable, disabled | — | — |
| `du-card-group` | CardGroup | disabled | — | — |
| `du-glow-effect` | GlowEffect | delegate, portalTarget, mode, themeAware, color, disabled, zIndex, disableEvent, eventTarget, glowShapeFollower, clipShapeFollower | — | — |
| `du-capsule-layout` | CapsuleLayout | glowMode, delegate, glowEffectPortalTarget, type, hoverGlow, glowEffectZIndex, disabled, block, dragOver, helpInfo | drop | — |
| `du-capsule-choice` | CapsuleChoice | glowMode, delegate, glowEffectPortalTarget, testId, choiceTitle, title, icon, activeIcon, active, type, hoverGlow, disabled, helpInfo | click | — |
| `du-capsule-button` | CapsuleButton | glowMode, delegate, glowEffectPortalTarget, buttonTitle, title, icon, hoverGlow, disabled, block, helpInfo | click | — |
| `du-capsule-drag-tip` | CapsuleDragTip | label, disabled, helpInfo | drop | — |
| `du-segmented-button` | SegmentedButton | glowMode, delegate, glowEffectPortalTarget, value, layout, block, appear, passive, disabled, readOnly, marker, itemGlowMode, containerGlowMode, containerGlowFlow, glowEffectZIndex, selectable, itemMinWidth | click, before-change, change, update:value | 是 |
| `du-tabbar` | Tabbar | glowMode, value, marker, layout, block, itemMinWidth, passive | before-change, change, update:value | 是 |
| `du-action-icon` | ActionIcon | glowMode, delegate, glowEffectPortalTarget, testId, name, label, color, disabled | click | — |
| `du-selection-chip` | SelectionChip | testId, name, selected, disabled, block, textOverflow, overflowHelpInfo, lines, readOnly, value, passive | change, update:selected | 是 |
| `du-filter-chip` | FilterChip | testId, name, selected, disabled, readOnly, value, passive | change, update:selected | 是 |
| `du-chip-group` | ChipGroup | multiple, readOnly, passive | change, update:value | 是 |
| `du-toast` | Toast | type, message, duration, closable, zIndex, renderAt | close | — |
| `du-progress` | Progress | value, max, size, status | — | — |
| `du-slider` | Slider | testId, name, value, min, max, step, disabled, readOnly, passive, wheel, wheelCommitDelay, width, label, valueLabel, unit, showValue, helpInfo, markers, subMarkers, markerLabels, hideCoveredMarkers | change, commit, update:value | 是 |
| `du-color-balls` | ColorBalls | name, value, format, colors, selectedIndex, showPresets, presetColor, disabled, readOnly, passive | change, update:value, update:colors, update:selected-index | 是 |
| `du-tag` | Tag | testId, variant, size, appearance, icon, disabled | click | — |
| `du-button` | Button | testId, variant, size, icon, selected, disabled, loading, block, textOverflow, lines, overflowHelpInfo, type | click | — |
| `du-input` | Input | testId, testIds, variant, value, placeholder, spellcheck, disabled, readOnly, clearable, passive, maxlength, rows, status, error, compactFieldMessage, type, min, max, block, align, name | input, change, clear, update:value | 是 |
| `du-input-number` | InputNumber | testId, testIds, value, min, max, step, precision, stepStrictly, disabled, readOnly, passive, name | input, change, update:value | 是 |
| `du-select` | Select | blurEnabled, testId, testIds, value, multiple, searchable, clearable, hideTagsOnSearch, query, placeholder, disabled, readOnly, open, renderAt, status, error, compactFieldMessage, block, maxVisible, maxTagCount, name, passive | change, option-click, open-change, search, clear, update:value, update:open, update:query | 是 |
| `du-text-selector` | TextSelector | blurEnabled, testId, value, multiple, open, renderAt, disabled, readOnly, placeholder, maxVisible, name, passive | change, option-click, open-change, update:value, update:open | 是 |
| `du-coachmark` | Coachmark | placement, tone, padding, trigger, open, disabled, inline, block, hideArrow, trackReference, offset, width, content, coachmarkTitle, title, description, parent, zIndex, renderAt, showDelay, hideDelay, passive | open-change, update:open | 是 |
| `du-menu` | Menu | blurEnabled, maxVisible, scrollable, listRole, multiSelectable, trigger, open, disabled, placement, offset, hideOnClick, showDelay, hideDelay, passive, overlay, parent, zIndex, renderAt | command, open-change, update:open | 是 |
| `du-menu-item` | MenuItem | testId, type, variant, value, icon, disabled, readOnly, checked, selected, itemRole, passive | click, change, update:checked | 是 |
| `du-device-card` | DeviceCard | glowMode, delegate, glowEffectPortalTarget, bgMode, type, forcedHover, hoverGlow, glowEffectZIndex, hoverRotate, hoverScale, interactionTarget | — | — |
| `du-performance-card` | PerformanceCard | cardTitle, title | — | — |
| `du-performance-card-item` | PerformanceCardItem | icon, itemTitle, title, helpInfo, description | — | — |
| `du-cloud-card` | CloudCard | icon, cardTitle, title, subtitle, description, bg, selected, tags, helpInfo, likeHelpInfo, collectHelpInfo, deleteHelperInfo, likeNum, collectNum | collect, like, delete | — |
| `du-brand-badge` | BrandBadge | — | — | — |
| `du-css-page` | CssPage | theme, typography, radius, shadow, texture, gap, disabledOpacity | — | — |
| `du-css-config` | CssConfig | theme, typography, radius, shadow, texture, gap, disabledOpacity, isolated | — | — |
| `du-css-default-config` | CssDefaultConfig | theme, typography, radius, shadow, texture, gap | — | — |
| `du-design-demo-card` | DesignDemoCard | heading, description, elevated, pill | — | — |
