# 微信小程序及其他小程序工程指南

## 1. 单位换算与字体

- `assets/tokens.json` 逻辑像素乘以 `2` 即可映射为 `rpx`（如 `2px → 4rpx`、`4px → 8rpx`、胶囊推荐最大宽 `248px → 496rpx`）。
- 在不直接支持可变字体轴的小程序运行环境中，可用 `fontTools.varLib.instancer` 从 `Saira.ttf` 切出静态宽体 WOFF2 子集（`wdth=112, wght=700` 与 `wdth=125, wght=600`，单文件 `< 18KB`）通过 `wx.loadFontFace` 加载，中文顺畅衔接系统黑体。

## 2. 几何、胶囊比例与动效

- **克制几何与内嵌纹理**：卡片推荐 `border-radius: 8rpx`，小标签 `4rpx`，工具键 `50%`，内嵌斜纹在 `overflow: hidden` 容器内用 `repeating-linear-gradient(-45deg, ...)` 齐平实现。
- **紧凑双环胶囊**：确认胶囊推荐 `border-radius: 9999rpx; max-width: 496rpx; width: fit-content;`，居中或靠右排列；需要通栏提交按钮时，相比拉宽胶囊更推荐矩形 `border-radius: 4rpx` 按钮。
- **移动端形态**：导航采用底部磨砂胶囊 Dock + `env(safe-area-inset-bottom)`，详情采用底部半屏弹窗（`cubic-bezier(0.22, 1, 0.36, 1)`），省略桌面端键帽提示以保持触控界面清爽。
