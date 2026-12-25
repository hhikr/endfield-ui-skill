# 桌面 Web 工程指南

## 1. 引入套件

```html
<link rel="stylesheet" href="./assets/endfield.css" />
<script type="module">
  import { initEndfieldMotion } from './assets/endfield-motion.js';
  import { createMountainModel, renderMountainCropSvg } from './assets/contours/terrain-engine.js';
  initEndfieldMotion(document);
  const mountain = createMountainModel(2026);
  document.querySelector('#hero-terrain').innerHTML = renderMountainCropSvg(mountain, {
    width: 1120, height: 460, cropX: 3.1, cropY: 2.2, zoom: 2.35, levels: 11,
  });
</script>
```

## 2. 推荐实践要点

- **字体打包**：`assets/endfield-primitives.css` 已默认挂载 32 KB `assets/fonts/Saira-var.woff2`（`wght 400–800`, `wdth 100%–125%`）；生产环境可将中文字体配为自托管 `HarmonyOS Sans SC` / `@fontsource-variable/noto-sans-sc` 或自然回退平台现代黑体。
- **双极与软件主题**：在 `<html>` 上设置 `data-ef-polarity="light|dark"` 与可选 `data-ef-domain`（配合 `assets/variant.js`）；浅底强调文字统一读取 `var(--ef-yellow-ink)` 保持 WCAG 2.1 AA 可读性。
- **按钮比例与缩进**：
  - 常规主按钮推荐 `.ef-btn-morph`（`2px → 6px` 微圆角，内置静息与悬停对称缩进）。
  - 高频确认胶囊 `.ef-btn-pill` 推荐保持 `width: fit-content; max-width: 15.5rem`（248px），靠右或居中放置；需要通栏块级提交时，相比拉宽胶囊更推荐矩形 `.ef-btn-morph--block`。
- **常态动效**：Tab / 分段开关使用独立 `transform + width` 阻尼滑块（`cubic-bezier(0.35,0,0.25,1)`）；抽屉与弹窗采用 `primaryDecel` / `heroScale`；表格筛选行加 `45ms` 轻错峰；所有过渡自动配合 `@media (prefers-reduced-motion: reduce)` 平滑降级。
- **材质层次**：依靠混凝土/深炭色阶差、`1px` 细线、居中柔和环境影以及齐平内嵌 `.ef-surface-stripe` 微斜纹建立通透的工业景深。
