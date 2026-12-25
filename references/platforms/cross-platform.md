# 跨端框架指南（React Native / Electron / Tauri / 桌面）

## 1. Electron / Tauri / WebView 桌面应用

- 直接引入 `assets/endfield.css` + `assets/endfield-motion.js` + `assets/contours/terrain-engine.js`。
- 根据运行平台自动设置 `data-ef-os="macos"` 或 `"windows"`，同步切换 `⌘K` 与 `Ctrl+K` 键帽提示及平台中文回退栈；将 `Saira` 置于字体链首位确保全平台西文与数字体验一致。
- 推荐使用**同屏混合极性**：深炭标题栏与右侧检查器（`#171717`）+ 白天混凝土主工作画布（`#F2F2F2`）；检查器底栏双环胶囊按钮靠右且保持 `max-width: 248px`。

## 2. React Native / Expo

- 卡片推荐 `borderRadius: 4`，标签/输入 `borderRadius: 2`，工具按钮圆形，双环确认胶囊保持 `borderRadius: 9999` + `maxWidth: 248` + `alignSelf: 'center'` 或 `'flex-end'`；需要通栏按钮时改用矩形 `borderRadius: 2`。
- 若目标运行环境需要静态字重/字宽文件，可用 Python 切分 `Saira`（`wdth=112` 与 `wdth=125`）：
  ```bash
  python3 -m fontTools.varLib.instancer Saira.ttf wdth=112 wght=700 -o Saira-Wide-Bold.ttf
  python3 -m fontTools.varLib.instancer Saira.ttf wdth=125 wght=600 -o Saira-Wider-SemiBold.ttf
  ```
- Reanimated 动效相比弹跳弹簧更推荐 `Easing.bezier(0.22, 1, 0.36, 1)`（面板/Sheet）与 `Easing.bezier(0.35, 0, 0.25, 1)`（Tab 滑块），并接入 `AccessibilityInfo.isReduceMotionEnabled()`。
