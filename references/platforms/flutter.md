# Flutter 工程指南（iOS / Android / Web / 桌面）

## 1. 推荐几何、字体与动效实践

- **双模态形状**：相比斜角裁切，更推荐卡片与容器使用 `RoundedRectangleBorder(borderRadius: BorderRadius.circular(4))`，微控件与页签用 `BorderRadius.circular(2)`，工具图标用 `CircleBorder()`；高亮确认胶囊用 `StadiumBorder()` 并通过 `ConstrainedBox(constraints: BoxConstraints(minWidth: 148, maxWidth: 248))` 保持紧凑比例，需要通栏提交时改用 `RoundedRectangleBorder(borderRadius: BorderRadius.circular(2))`。
- **材质与纹理**：通过 `ClipRRect` 配合 `CustomPainter` 在容器边界内绘制齐平 `-45°` 细斜纹；景深依靠明度阶梯、1px 细线与柔和环境阴影建立。
- **字体**：复用 `templates/flutter/fonts/Saira.ttf`（SIL OFL 1.1），通过 `FontVariation('wdth', 112)`（字段/数字）与 `FontVariation('wdth', 125)`（英文眉标）配 `FontFeature.tabularFigures()`，中文自然衔接系统现代黑体或 `HarmonyOS Sans SC`。
- **地质等高线**：用 `CustomPainter` 移植 `assets/contours/terrain-engine.js` 的域翘曲脊状分形高程场，或直接渲染 `assets/contours/contour-corner-rt.svg` / `contour-corner-lb.svg`，呈现不规则闭合峰环与自然边沿截断。
- **阻尼动效**：推荐使用 `Cubic(0.22, 1.0, 0.36, 1.0)`（抽屉 / BottomSheet / 变形按钮）与 `Cubic(0.35, 0.0, 0.25, 1.0)`（滑块 Tab / Dock），并尊重 `MediaQuery.disableAnimationsOf(context)`。
