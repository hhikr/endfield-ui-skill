# Android 原生（Jetpack Compose / Views）工程指南

## 1. Token 映射与字体

- 逻辑像素 `1:1` 对应 `dp`，字号用 `sp` 跟随系统缩放；通过 `isSystemInDarkTheme()` 切换白天混凝土与黑夜深炭两套色板，浅底强调文字采用 WCAG AA 校准墨色（如 `#6E5600`）。
- **字体配置**：将 `Saira` 可变字体放入 `res/font/`，Compose 使用 `FontVariation.Settings(FontVariation.width(112f), FontVariation.weight(700))`（字段/数字）与 `width(125f)`（英文眉标），配合 `fontFeatureSettings = "tnum"`；中文自然回退系统 **Noto Sans CJK SC** / **HarmonyOS Sans SC**（正文建议 `≥ 15sp`，行高 `1.6`）。

## 2. 双模态几何与胶囊比例

- **克制微圆角**：相比尖锐切角，更推荐卡片用 `RoundedCornerShape(4.dp)`、标签/输入框用 `RoundedCornerShape(2.dp)`、工具按钮用 `CircleShape`（保持 `≥ 48.dp` 触控热区）。
- **紧凑双环确认胶囊**：使用 `CircleShape` + 外层 `4.dp` 细环描边，推荐配合 `.widthIn(min = 148.dp, max = 248.dp)` 保持精致比例；需要通栏主按钮时，相比 `.fillMaxWidth()` 胶囊更推荐 `RoundedCornerShape(2.dp)` 矩形按钮。
- **内嵌微斜纹与地形等高线**：用 `Modifier.drawBehind` 在 `clipToBounds()` 边界内绘制 `-45°` 细斜纹；头部摘要区可叠加极淡（`6%–10%`）预裁剪地质等高线矢量 `ImageVector`。

## 3. 动效曲线与无障碍

- 相比高弹跳弹簧曲线，更推荐 `CubicBezierEasing(0.22f, 1f, 0.36f, 1f)`（ModalBottomSheet、抽屉、卡片）与 `CubicBezierEasing(0.35f, 0f, 0.25f, 1f)`（底部胶囊 Dock 滑块、Switch）。
- 尊重系统 `AnimatorDurationScale == 0f` 减少动态效果设置。
