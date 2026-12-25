# 《明日方舟：终末地》通用 UI 设计系统规范（v2.0）

> **定位**：本规范为 `endfield-ui-skill` v2.0 的核心工程参考文档，面向桌面 Web、专业工作台、文档与内容门户、数据与百科工具以及移动端/跨端应用，将《明日方舟：终末地》（Arknights: Endfield）的设计语言提炼为可自由适配任意软件场景的通用界面体系。
>
> **一手视觉依据**：全部色阶、字体策略、圆角比例、地质等高线算法与动效曲线均提炼自 7 个官方线上生产站点（国服/国际服官网、新闻归档与详情、版本前瞻站、活动专题站、账号与创作者门户、官方充值中心）、森空岛官方终末地 Wiki 样式引擎（`wiki.skland.com/endfield`）以及 19 张官方实机 UI 截屏，并结合 Web / iOS / Android / Flutter 通用软件人机工程进行归一化适配。

---

## 1. 设计语言全景概览

终末地的视觉基因属于**瑞士工业精密主义（Swiss Industrial Precision）**：以克制的建筑混凝土浅灰与深炭黑建立秩序，让品牌强调色、宽体几何西文排印、真实地质等高线与阻尼机械动效在理性空间中自然成立。

| 维度 | 核心设计规范 | 推荐工程落点 |
| :--- | :--- | :--- |
| **明暗基底** | 白天混凝土（`#FFFFFF`–`#CFCFCF`）与黑夜深炭（`#101010`–`#383838`）双极共存，支持单极或同屏混合极性（深外壳 + 浅工作表） | `assets/tokens.json`、`[data-ef-polarity="light|dark"]` |
| **双模态几何** | 锐利工业矩形（卡片 `4px`、微控件/常规按钮 `2px`，主按钮悬停舒展至 `6px`）与紧凑硬件双环胶囊（`9999px`，`min-width: 148px; max-width: 248px`）+ 纯圆工具键（`50%`）形成张力 | `assets/endfield-primitives.css`（`.ef-btn-morph` / `.ef-btn-pill` / `.ef-btn-morph--block` / `.ef-btn-icon`） |
| **材质与景深** | 依靠中性明度阶梯、`1px` 细线、居中柔和环境影（`0 6px 20px rgba(0,0,0,0.06)`）、节制毛玻璃（`blur(5–12px)`）与容器边界内齐平 `-45deg` 微斜纹建立层次 | `.ef-surface-stripe`、`--ef-shadow-ambient` |
| **排印系统** | 开源可变宽体几何西文 **`Saira`（SIL OFL 1.1，`wdth 112%` 字段数字 + `125%` 英文眉标 + `tabular-nums`）** 搭配干净现代黑体 **`HarmonyOS Sans SC` / `Noto Sans SC`**，等宽体留给代码与终端 | `assets/fonts/Saira-var.woff2`（32 KB）、`--ef-font-ui` |
| **地质等高线** | ~3 KB 纯 JS 域翘曲脊状分形连续山体模型（5-octave fBm + `1-\|n\|` 山脊 + 双重域翘曲 + Marching Squares），按 `(cropX, cropY, zoom)` 随机截取不规则闭合峰环与图幅边截断，低语透明度 `5%–14%` | `assets/contours/terrain-engine.js`、静态对角 SVG |
| **阻尼机械动效** | 快出稳停的无回弹减速曲线贯穿日常交互（Tab 滑块、按钮变形、抽屉/Sheet、筛选错峰、KPI 数字滚动、3 脉冲 CRT 闪锁 Toast），并内置 `prefers-reduced-motion` 对等支持 | `assets/endfield-motion.js`、`--ef-ease-decel` / `--ef-ease-snap` |

---

## 2. 双极性混凝土与炭黑色彩体系（`assets/tokens.json`）

### 2.1 浅色工业混凝土梯阶（Daylight Concrete — `color.light`）

| Token (`tokens.json` / CSS) | Hex 值 | 推荐用途 |
| :--- | :--- | :--- |
| `bg0` / `--ef-bg-0` | `#FFFFFF` | 纯白纸面、浮起工作表、主文档阅读区 |
| `bg1` / `--ef-bg-1` | `#FAFAFA` | 微暖白卡片、触感分页拨盘面 |
| `bg2` / `--ef-bg-2` | `#F2F2F2` | 默认浅色页面混凝土主画布 |
| `bg3` / `--ef-bg-3` | `#E6E6E6` | 次级静音带、分页药丸槽、轻量标签底 |
| `bg4` / `--ef-bg-4` | `#D9D9D9` | 章节标题箭头滑块、印刷色条配对灰 |
| `bg5` / `--ef-bg-5` | `#CFCFCF` | 重混凝土分隔基底、工业台面底色 |
| `ink1` / `--ef-ink-1` | `#191919` | 主标题与核心正文墨色 |
| `ink2` / `--ef-ink-2` | `#292929` | 高密度文档与百科正文墨色 |
| `ink3` / `--ef-ink-3` | `#5E5E5E` | 次级元信息与字段标签 |
| `ink4` / `--ef-ink-4` | `#6B6B6B` | WCAG AA 校准弱化辅助文字（在 `#F2F2F2` 上 `≥ 4.6:1`） |
| `inkDisabled` / `--ef-ink-disabled` | `#A7A7A7` | 禁用态文字 |

### 2.2 深色炭灰与黑曜石梯阶（Charcoal & Obsidian — `color.dark`）

| Token (`tokens.json` / CSS) | Hex 值 | 推荐用途 |
| :--- | :--- | :--- |
| `bg0` / `--ef-bg-0` | `#101010` | 深页脚、沉浸底层黑曜石画布 |
| `bg1` / `--ef-bg-1` | `#141414` | 核心深黑基底 |
| `bg2` / `--ef-bg-2` | `#171717` | 深色模式默认页面画布 |
| `bg3` / `--ef-bg-3` | `#191919` | 深色主舞台、深色卡片基面 |
| `bg4` / `--ef-bg-4` | `#212121` | 抬升深色面板、键盘键帽底座 |
| `bg5` / `--ef-bg-5` | `#2C2D2E` | 深炭灰条目行与侧边检查器外壳 |
| `bg6` / `--ef-bg-6` | `#383838` | 深色按钮默认态（悬停 `#484848` / 按下 `#282828`） |
| `ink1` / `--ef-ink-1` | `#FFFFFF` | 深底主标题与高亮文本 |
| `ink2` / `--ef-ink-2` | `#EEEEEE` | 深底常规正文 |
| `ink3` / `--ef-ink-3` | `#BFBFBF` | 深底次级元数据 |
| `ink4` / `--ef-ink-4` | `#8C8C8C` | WCAG AA 校准深底弱化文字（在 `#212121` 上 `≥ 4.78:1`） |

### 2.3 品牌强调色、软件主题调制与 WCAG AA 对比度

- **默认终末地工业黄（`endfield-yellow`）**：主品牌亮黄 `#FFFA00`（按下 `#EEEA00`），实心黄按钮交互三态采用 `#F2E200 → #F2E861 → #918800`，搭配深炭黑文字 `#191919`（对比度 `4.79:1 – 15.85:1`）。
- **按软件行业合规调制的主题预设（`data-ef-domain`）**：
  - `editorial-gold`（出版 / 财经 / 活动专题）：`#FFE36B / #F1CA41`，浅底墨色 `#785800`
  - `clinical-cyan`（云算 / 医疗 / 科研数据）：`#00D4FF / #00A8CC`，浅底墨色 `#006680`
  - `safety-orange`（硬件 / 物流 / 制造）：`#FF7A00 / #F06A00`，浅底墨色 `#9E4200`
- **浅底强调文字可读性**：浅色模式下，文字型高亮标（如 `//` 眉标、状态强调词）统一读取 WCAG AA 校准的 `--ef-yellow-ink`（默认工业赭金 `#6E5600`，在 `#FFFFFF` 上 `7.01:1`，在 `#F2F2F2` 上 `6.27:1`）。
- **印刷对位三色标**：由电品红 `#FF00F0` / `#FF1AAC`、终末地黄 `#FFFA00`、电薄荷青 `#00FFA2` 构成，水平分割线呈 **`1 : 1 : 4`** 比例（高度 `2px–4px`），纵向边栏标配 `#D9D9D9` 灰柱；每个视口推荐点缀 `1–2` 处以保持建筑克制感。
- **语义与分级色**：
  - **6 级分层色**（明/暗校准）：灰 `#8C8C8C/#B2B2B2` · 绿 `#6D9A00/#B4D945` · 蓝 `#1DA6E0/#33C2FF` · 紫 `#9959FF/#B380FF` · 黄 `#CC9900/#FFCC00` · 橙 `#E56700/#FF7100`
  - **状态通知色**：信息 `#1CB7F0/#33C2FF` · 成功 `#7DCB1A/#B4D945` · 警告 `#E1BD00/#FFCC00` · 危险 `#C92A30`（浅底白字 `5.44:1`）/ `#FF8080` · 45° 橙色菱形未读标 `#FF7500`

---

## 3. 字体排印与光学归一化

官方站点采用 `HarmonyOS Sans SC`（中文/UI）配商用宽体几何西文（`Novecento Sans Wide` / `Gilroy` / `HG DIN`）。本套件以开源 SIL OFL 1.1 可变字体 **`Saira`** 精准承接宽体几何西文比例，并将其置于字体链首位与现代黑体无缝混排：

| 排印角色 | 推荐字体与可变轴配置 | 典型用途 |
| :--- | :--- | :--- |
| **宽体几何西文 / 数字（默认）** | **`Saira`**（`assets/fonts/Saira-var.woff2`，32 KB）：`wdth: 112%`（`--ef-wide`）+ `font-variant-numeric: tabular-nums` | 数值、KPI、时间戳、按钮文字、品牌英文字标、表单字段 |
| **加宽英文眉标 / 幽灵序号** | **`Saira`**：`wdth: 125%`（`--ef-wider`），全大写 `letter-spacing: 0.14em` | `// OVERVIEW`、`01` 区块编号、状态微标 |
| **中文 UI 与正文** | **`HarmonyOS Sans SC`** → **`Noto Sans SC`** → 平台原生黑体（`PingFang SC` / `Microsoft YaHei UI`）；正文 `400`、`letter-spacing: 0` | 导航、正文阅读、长文档、表单说明、中文章节标题 |
| **等宽代码体** | `JetBrains Mono` / `SF Mono` / `Cascadia Mono` | 仅用于代码片段、命令参数、日志与终端输出 |

- **行高比例**：标题/按钮/标签/数字 `1.20`；英文正文 `1.35`（长文 `1.55`）；中文正文 `1.40`（长文 `1.60`）。
- **光学归一化**：将大屏视觉尺寸归一化到标准软件界面——桌面主 CTA 高度 `40–48px`，正文 `14–15px`（移动端 `≥ 15px`），辅助微标 `11–12px`。

---

## 4. 双模态几何与按钮细节（`assets/endfield-primitives.css`）

1. **变形矩形主按钮（`.ef-btn-morph`）**：
   - 外框为 `2px` 微圆角，悬停时（`200ms cubic-bezier(0.22, 1, 0.36, 1)`）柔和舒展至 `6px`。
   - **对称左标缩进**：静息时左侧竖条（`#FFFA00`）外距 `14px`（`0.875rem`）、距文案首字 `11.5px`；悬停时竖条变形为右向实心三角并右移 `+0.22rem`，文案同步右移 `+0.45rem`，在两态下都保持约 `10px` 呼吸空隙。
   - 当需要通栏宽度（`width: 100%`）的块级操作按钮时，推荐使用 `.ef-btn-morph--block`（矩形微圆角，左右对齐利落）。
2. **紧凑双环胶囊按钮（`.ef-btn-pill`）**：
   - `border-radius: 9999px` 胶囊主体 + 外扩 `4px` 的 `1px` 同心外环 + 左侧 `•────` 工程导引线（`.ef-pill-track`）。
   - **紧凑长度比例**：默认保持 `width: fit-content; min-width: 9.25rem (148px); max-width: 15.5rem (248px)`（宽高比控制在约 `≤ 5.5:1`），居中或靠右排列，维持精致的精密硬件按键比例。
3. **纯圆工具按钮与触感分页器（`.ef-btn-icon` / `.ef-pagination`）**：
   - 关闭（`✕`，悬停旋转 `90deg`）、返回、加减与快捷图标采用 `50%` 纯圆；分页器采用 `9999px` 混凝土药丸槽（内嵌 5% 微斜纹）配两端双环纯圆拨盘。
4. **容器与内嵌材质**：
   - 卡片/瓷砖 `4px`，小控件/键帽/页签 `2px`；`.ef-surface-stripe` 通过 `inset: 0; overflow: hidden` 在容器内部齐平铺设 `-45deg` 微斜纹。

---

## 5. 连续地质等高线引擎（`assets/contours/terrain-engine.js`）

- **轻量连续山体模型（~3 KB 纯 JS）**：基于确定性种子的 **5-octave fBm + 脊状分形（`1 - |n|`）+ 双重域翘曲（Domain Warping）** 构造无限连续二维高程场，经带鞍点消歧的 **Marching Squares** 提取闭合峰环与自然图幅截断线，并做 Chaikin 平滑。
- **随机视窗截取**：通过 `createMountainModel(seed)` 与 `renderMountainCropSvg(model, { cropX, cropY, zoom, levels })` 任意平移缩放截取，自然呈现不规则山脊、鞍部与谷地，避免规则同心圆感。
- **静态资源与视觉预算**：提供 `contour-corner-rt.svg`、`contour-corner-lb.svg` 与 `contour-relief-ribbon.svg`；推荐低语透明度 `5%–14%`，每视口保持 `1–2` 处技术纹样。

---

## 6. 阻尼机械动效体系（`assets/endfield-motion.js`）

### 6.1 核心缓动曲线（`tokens.json → motion.easing`）

| 语义标识 | CSS 变量 | 精确方程 | 典型场景 |
| :--- | :--- | :--- | :--- |
| `primaryDecel` | `--ef-ease-decel` | `cubic-bezier(0.22, 1, 0.36, 1)` | 抽屉、Bottom Sheet、按钮变形、卡片微抬、列表入场、数值条变化 |
| `uiSnap` | `--ef-ease-snap` | `cubic-bezier(0.35, 0, 0.25, 1)` | Tab / Dock 滑块跟随、分段开关、复选/拨动开关、筛选响应 |
| `heroScale` | `--ef-ease-hero` | `cubic-bezier(0.16, 1, 0.3, 1)` | 命令面板（`⌘K`）、对话框从 `scale(0.95) → 1` 稳健定帧 |
| `curtainWipe` | `--ef-ease-wipe` | `cubic-bezier(0.78, 0.14, 0.15, 0.86)` | 水平 `clip-path` 幕布揭示与视图转场 |
| `bootCurtain` | `--ef-ease-boot` | `cubic-bezier(1, 0, 0.7, 1)` | 启动黄幕高速左→右清扫 |

### 6.2 时长节奏与标志性编排

- **时长建议**：微反馈 `140–200ms` · 面板/滑块/抽屉 `240–320ms` · 列表与错峰入场 `260–380ms`（错峰步长 `45–80ms`，总控 `≤ 500ms`）。
- **招牌编排**：启动黄幕清扫（`runBootCurtain`）、Toast/角标 3 脉冲 CRT 闪锁点火（`flickerLock`，锁定于 `opacity: 1`）、`SectionTitle` 两段式滑入与 `-45deg → 0deg` 箭头回正（`revealSectionTitle`）、滚动错峰揭示（`observeReveals`）。
- **无障碍对等**：CSS 与 JS 双重响应 `prefers-reduced-motion: reduce`，开启时跳过过渡并将揭示元素直接稳定显示于 `opacity: 1; transform: none; clip-path: none`。

---

## 7. 六大通用布局原型与跨端适配

| 编号 | 通用布局原型 | 推荐极性 | 典型真实软件场景 |
| :--- | :--- | :--- | :--- |
| **P1** | **官网与产品发布页** | 浅/深章节交替 | 品牌官网、开发者工具首页、产品发布专题 |
| **P2** | **专业桌面工作台 / 控制台** | 深色或深壳浅表混合 | 云平台、AI 路由调度台、可观测性监控、IDE 面板 |
| **P3** | **高调白文档与编辑出版** | 纯白 / 浅混凝土 | API 文档、技术博客、财经研报、更新日志 |
| **P4** | **数据目录与检索图鉴** | 浅/暗双模 | 资产库、组件文档检索、设计系统目录、知识库 |
| **P5** | **正交流程与节点蓝图** | 分层明暗混合 | CI/CD 流水线、AI 工作流编排、IoT 拓扑 |
| **P6** | **移动端 App 与触控工具** | 浅/暗双模 | 能源与硬件控制 App、移动审批、现场巡检 PWA |

- **留白节奏**：保留约 `45%–60%` 呼吸空间与紧致信息簇形成对比；单视口保持 `1–2` 处技术纹样。
- **跨端响应**：移动端自动将侧栏收敛为底部磨砂胶囊 Dock、将右侧抽屉转为 Bottom Sheet、省略键盘键帽提示并确保 `≥ 44px` 触控热区；桌面端按 `macos` / `windows` 切换 `⌘` 与 `Ctrl` 键帽。
