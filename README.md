# endfield-ui-skill

面向 AI Coding Agent 与前端/跨端开发者的 **《明日方舟：终末地》瑞士工业精密设计系统 Skill**，适用于真实通用软件产品（官网、文档、SaaS 控制台、桌面工具、移动 App、跨端与小程序）。

## 核心设计特性

1. **双极混凝土与炭灰架构**：白天工业混凝土（`#FFFFFF`–`#CFCFCF`）与深炭黑（`#101010`–`#383838`）双底座，支持同屏混合极性、浅/深章节交替以及按产品行业平滑调制主强调色（并自动校准浅底 WCAG AA 文字墨色）。
2. **双模态几何与比例美学**：`2px→6px` 对称缩进左竖条变形三角 CTA（`.ef-btn-morph`）+ 紧凑硬件感 `9999px` 双环胶囊按钮（`.ef-btn-pill`，推荐控制在 `148–248px`）+ `50%` 纯圆工具键 + `2px–4px` 锐利卡片 + 容器内部齐平 `-45deg` 微斜纹（`.ef-surface-stripe`）。
3. **~3 KB 连续山体模型等高线引擎**：内置 [assets/contours/terrain-engine.js](assets/contours/terrain-engine.js)（5 阶梯度 fBm + 脊状分形 + 两级域翘曲 + Marching Squares），支持按任意 `(cropX, cropY, zoom)` 实时随机截取真实不规则山脊与闭合峰环。
4. **`Saira` 可变宽体轴 × 现代黑体**：内置 32 KB [assets/fonts/Saira-var.woff2](assets/fonts/Saira-var.woff2)（SIL OFL 1.1，`wght 400–800`、`wdth 100%–125%`、`tnum`），以 `112%` 排布字段/数值/编号、`125%` 排布英文全大写眉标与字标；中文采用 `HarmonyOS Sans SC` / `Noto Sans SC` 或平台现代黑体。
5. **全场景多端适配与常态阻尼动效**：覆盖 Desktop / Tablet / Mobile、macOS / Windows / iOS / Android、昼夜极性与多行业主题色；采用无回弹阻尼曲线（`(.22,1,.36,1)`、`(.35,0,.25,1)`、`(.16,1,.3,1)`）贯穿 Tab 滑块、抽屉、Bottom Sheet、命令面板、表格筛选与 CRT 闪锁通知。

## 本地体验交互 Demo

```bash
python3 -m http.server 8080
# 打开 http://localhost:8080/demo/index.html
```

## 目录结构

- `SKILL.md` — Agent Skill 主入口
- `docs/design-system-spec.md` — 完整设计系统规范
- `assets/` — `tokens.json`、`endfield-primitives.css`、`endfield.css`、`endfield-motion.js`、`variant.js`、`fonts/Saira-var.woff2`、`contours/terrain-engine.js` 与 `draw-contours.mjs`
- `demo/` — 通用产品四场景实时适配交互演示
- `references/` — 8 篇核心参考文档 + 7 篇分平台工程指南
- `templates/` — 可组合 Web 起点模板与 Flutter 参考套件

## 许可

- 代码、Token 与规范文档遵循本仓库 `LICENSE`。
- `assets/fonts/Saira-var.woff2` 与 `templates/flutter/fonts/Saira.ttf` 为 Saira（SIL Open Font License 1.1）。
- 本仓库不包含任何游戏官方版权美术素材或专有字体文件。
