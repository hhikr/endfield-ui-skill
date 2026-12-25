# 工程级阻尼机械动效指南

终末地动效的核心手感，是贯穿日常交互的**精密仪器阻尼响应**：起步干脆、收尾稳健、无回弹过冲、因果清晰，并自然兼容无障碍降级。

## 1. 推荐缓动曲线

相比带有果冻回弹（`y > 1`）或起步迟滞的曲线，更推荐以下 5 组实测阻尼缓动：

| 语义标识 | CSS 变量 | 精确方程 | 适用日常交互场景 |
| :--- | :--- | :--- | :--- |
| `primaryDecel` | `--ef-ease-decel` | `cubic-bezier(0.22, 1, 0.36, 1)` | **主力曲线**：抽屉滑出、Bottom Sheet 拉起、按钮变形、卡片微抬、列表入场、数字条变化 |
| `uiSnap` | `--ef-ease-snap` | `cubic-bezier(0.35, 0, 0.25, 1)` | **高频快切**：Tab / Dock 滑块跟随、分段开关、复选与开关拨动、筛选状态切换 |
| `heroScale` | `--ef-ease-hero` | `cubic-bezier(0.16, 1, 0.3, 1)` | **浮层落定**：命令面板（`⌘K`）、模态对话框从 `scale(0.95) → 1` 稳健定帧 |
| `curtainWipe` | `--ef-ease-wipe` | `cubic-bezier(0.78, 0.14, 0.15, 0.86)` | **幕布擦除**：水平 `clip-path` 揭示与局部视图转场 |
| `bootCurtain` | `--ef-ease-boot` | `cubic-bezier(1, 0, 0.7, 1)` | **启动扫幕**：全屏品牌黄幕布 `scaleX(0→1→0)` 高速清扫，适合首次进入或大章节切换 |

## 2. 时长与错峰节奏

| 交互级别 | 推荐时长 | 错峰步长 | 典型场景 |
| :--- | :--- | :--- | :--- |
| 微反馈（Hover / Press / Switch） | `140–200ms` | — | 按钮左竖条变形三角、外环点亮、关闭键 `90deg` 旋转、开关拨动 |
| 导航与面板（Tab Glider / Drawer / Modal / Sheet） | `240–320ms` | — | Tab 滑块位移、命令面板缩放、右侧抽屉与底部 Sheet 滑入 |
| 列表与区块入场（Filter / Tab Panel / Scroll Reveal） | `260–380ms` | `45–80ms`（总控在 `≤500ms`） | 表格筛选行重新入场、Tab 切换内容显影、滚动错峰 |
| 招牌编排（SectionTitle / CRT Flicker / Boot Curtain） | `320–600ms` | — | 章节箭头二段回正、Toast 3 脉冲闪锁点火、黄幕清扫 |

## 3. 日常交互动效清单

相比只在特定展示页呈现动画，更推荐将阻尼动效自然融入产品的每一处高频交互：

1. **Tab / 分段开关 / 移动端 Dock**：使用独立滑块层沿 `uiSnap (0.35,0,0.25,1)` 连续滑移，带来顺滑的刻度定位感。
2. **主按钮交互**：`.ef-btn-morph` 悬停时 `2px → 6px` 微舒展且左竖条变形为三角（保持约 `10px` 对称间隙）；`.ef-btn-pill` 悬停时外环提亮、导引线 `•────` 舒展、按下轻微回弹至 `scale(0.985)`。
3. **筛选与列表切换**：过滤条件变更后，可见行做 `translateX(-8px) → 0` + `opacity` 的 `45ms` 轻错峰入场。
4. **数值切换与仪表条**：切换计费周期、环境或选中节点时，关键 KPI 数字做 `260–360ms` 缓动过渡（配合 `tabular-nums` 保持等宽稳定），进度与负载条用 `320ms decel` 平滑伸缩。
5. **抽屉 / Bottom Sheet / 命令面板**：滑入配 `backdrop-filter` 柔和暗幕，关闭速度可设为打开的约 `0.75×`，收尾更显利落。
6. **状态通知（Toast / 确认反馈）**：推荐采用 **3 脉冲 CRT 闪锁点火**（`0 → 0.55 → 0.05 → 0.65 → 0.12 → 1`，约 `320–420ms`），完成后稳定定格于 `opacity: 1`。
7. **章节主标题（`SectionTitle`）**：灰块水平滑出（`500ms decel`）后延迟约 `300ms`，内部箭头从 `-45deg` 回正至 `0deg`（`200ms`）。

## 4. `prefers-reduced-motion` 无障碍对等

CSS 与 `assets/endfield-motion.js` 双重检测 `prefers-reduced-motion: reduce`：
- 开启减少动态效果时，过渡与动画时长自动收敛至 `0.01ms`（或直接跳过），启动黄幕保持隐藏，所有 `.ef-reveal` / `.ef-flicker-lock` / `.ef-section-title` 直接稳定呈现于 `opacity: 1; transform: none; clip-path: none;`，确保信息完整可见。
