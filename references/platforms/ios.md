# iOS 原生（SwiftUI / UIKit）工程指南

## 1. Token 映射与字体

- 逻辑像素 `1:1` 对应 `pt`，读取 `assets/tokens.json` 定义 `Color` 与 `CGFloat` 常量，响应 `@Environment(\.colorScheme)` 切换白天混凝土（`#F2F2F2` / `#FFFFFF`）与黑夜深炭（`#171717` / `#212121`）。
- **字体打包**：将 `Saira.ttf` 注册进 `Info.plist` (`UIAppFonts`)，通过 `CTFontDescriptor` 设置 `wdth` 轴（`112` 用于字段数字、`125` 用于英文全大写眉标）并开启 `.monospacedDigit()`；中文自然回退系统 **PingFang SC** 兼顾包体与 Dynamic Type（正文建议 `≥ 15pt`）。

## 2. 双模态几何与胶囊比例

- **克制微圆角**：卡片用 `RoundedRectangle(cornerRadius: 4)`，页签/输入/小标签用 `cornerRadius: 2`，工具按钮用 `Circle()`（保持 `≥ 44pt` 触控区）。
- **紧凑双环确认胶囊**：使用 `Capsule()` + 外扩 `4pt` 的 `Capsule().stroke(..., lineWidth: 1)`，推荐通过 `.frame(minWidth: 148, maxWidth: 248)` 保持利落紧凑（居中或右对齐）；需要通栏块级提交按钮时，相比 `.frame(maxWidth: .infinity)` 拉宽胶囊更推荐 `RoundedRectangle(cornerRadius: 4)`。
- **材质与纹理**：用 `Canvas` 在容器 `.clipped()` 内部绘制齐平 `-45°` 细斜纹，浮层可按需叠加 `.ultraThinMaterial`。

## 3. 动效与无障碍

- 推荐阻尼曲线：`Animation.timingCurve(0.22, 1, 0.36, 1, duration: 0.28)`（Sheet / 面板）与 `Animation.timingCurve(0.35, 0, 0.25, 1, duration: 0.22)`（`matchedGeometryEffect` 滑块 Tab / Dock）。
- 检测 `@Environment(\.accessibilityReduceMotion)`，开启时直接跳过动画并完整展示内容。
