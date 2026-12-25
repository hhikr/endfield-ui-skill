---
name: endfield-ui
description: "Build authentic, non-templated UI inspired by Arknights: Endfield (明日方舟：终末地 / 终末地风格 / 瑞士工业精密风) across any platform and product domain: web, mobile web, desktop apps, iOS, Android, Flutter, React Native, and mini programs. Dual-polarity daylight concrete (#FFFFFF–#CFCFCF) and smoked charcoal (#101010–#383838), bimodal geometry (2px→6px morphing bar-to-triangle CTA, compact 9999px double-ring pills around 148–248px, 50% circular utility buttons, 2–4px crisp cards), flush interior -45deg micro-stripes and soft centered ambient elevation, Saira variable wide-axis Latin/numerals (112%/125%) paired with HarmonyOS Sans SC / Noto Sans SC, procedural domain-warped geological mountain contours (~3KB), restrained 1:1:4 tricolor registration accents, and ubiquitous damped mechanical motion. Uses no game assets."
---

# 终末地设计系统 Skill（`endfield-ui`）

本 Skill 帮助你在**任意真实软件场景**（产品官网、文档、SaaS 控制台、桌面专业工具、移动端 App、跨端与小程序）中呈现《明日方舟：终末地》的**瑞士工业精密主义（Swiss Industrial Precision）**设计语言，让不同产品在各自业务语境下自然生长出秩序感与辨识度。

> **设计气质指引（供构思参考）**：
> 建筑混凝土与磨砂炭灰构成克制底座，用 45%–60% 开阔留白与紧凑信息簇拉开疏密张力；在几何上营造「锐利微圆角矩形」与「紧凑精密硬件胶囊/纯圆」的双模态呼应；用快出稳停的阻尼机械动效串联每一次真实交互。

---

## 一、开工四步法：按内容与环境自然演化

### 第 1 步：确定产品上下文与适配变量

先识别目标产品的 5 个环境变量，让界面骨架由真实使用场景自然决定：

| 环境变量 | 推荐适配策略 |
| :--- | :--- |
| **设备与屏幕尺寸** | **Desktop（≥1024px）**：可折叠窄侧栏 / 分栏工作台 / 宽裕留白；**Tablet（640–1023px）**：双列自适应 + 抽屉导航；**Mobile（360–430px）**：将侧栏自然收敛为**底部磨砂胶囊 Dock**，右侧抽屉转为**底部拉起 Bottom Sheet**，触控区保持 `≥ 44–48px`，背景纹样保持清爽轻盈。 |
| **操作系统语境** | **macOS**：使用 `⌘` / `⌥` 快捷键提示，中文自然回落至 `HarmonyOS Sans SC` / `PingFang SC`；**Windows**：使用 `Ctrl` / `Alt` 提示，中文回落至 `HarmonyOS Sans SC` / `Microsoft YaHei UI`；**iOS / Android**：以触控手势与底部操作区为主，省去桌面快捷键提示，中文正文以 `≥ 15px` 保障小屏清晰阅读。 |
| **昼夜极性** | **白天混凝土（Light Concrete）**与**黑夜深炭（Dark Charcoal）**同等核心。相比通篇单一明暗，更推荐结合内容采用**同屏混合极性**（深炭外壳 `#171717` 嵌白天混凝土主画布 `#F2F2F2`，或长页浅/深章节交替），形成建筑空间感。 |
| **软件主题色** | 默认以终末地信号黄（`#FFFA00` / 按钮填充 `#F2E200`）作为行动锚点；当具体产品有自身行业属性时，可平滑调制为出版暖金（`#FFE36B`）、云算青蓝（`#00D4FF`）或工程橙（`#FF7A00`）等主题色，并保留混凝土/炭灰双极底座；浅底强调文字推荐使用经过 WCAG AA 校准的深色墨色（如 `#6E5600`），相比直接将亮黄用作浅底文字可读性更佳。 |
| **场景原型** | 按真实产品形态选择空间骨架（详见 `references/patterns.md`）：产品着陆/发布站、高调白文档阅读器、桌面专业工作台/控制台、高密度图鉴与遥测表、正交工程流画布、移动端触控 App。 |

### 第 2 步：双模态几何、比例与材质

终末地标志性的工业精致感来自**锐利微圆角矩形（`0–4px`）与紧凑硬件胶囊/纯圆（`9999px` / `50%`）的双模态张力**：

1. **Web / 桌面主行动按钮（`.ef-btn-morph`）**：
   - 相比传统尖锐斜切角，更推荐采用 `2px` 微圆角矩形（悬停柔和过渡至 `6px`，`200ms cubic-bezier(0.22, 1, 0.36, 1)`）。
   - 左侧内嵌竖条在悬停时变形为右向实心三角。推荐保持双向光学对称：静息态左外距 `14px`、竖条距首字 `11.5px`；悬停态三角右移 `+0.22rem`、文案同步右移 `+0.45rem`，在两态下都留出 `~10px` 清晰呼吸空隙。
   - 若窄表单或侧边抽屉底栏需要全宽块级主操作，推荐使用矩形 `.ef-btn-morph--block`（上限 `384px`）。
2. **高频确认双环胶囊按钮（`.ef-btn-pill`）**：
   - `border-radius: 9999px` 胶囊主体 + 外扩 `4px` 的 `1px` 同心外环 + 左侧工程导引线 `•──── 标签`。
   - **紧凑长度比例建议**：高圆角胶囊在宽高比不超过 `~5.5:1` 时最显精致硬件感，推荐保持 `width: fit-content; min-width: 148px; max-width: 248px;`（配 2–7 汉字或 1–3 英文词的利落动词）。在桌面检查器底栏中**靠右或居中放置**，在移动端 Bottom Sheet 中**居中放置或与左侧圆形取消键并排**；相比把高圆角胶囊拉成通栏长条，需要占满宽度的场景更推荐切换为矩形 `.ef-btn-morph--block`。
3. **工具按钮与硬件分页器（`.ef-btn-icon` / `.ef-pagination`）**：
   - 关闭（悬停平滑旋转 `90deg`）、展开、返回、加减等图标键推荐使用 **`50%` 纯圆**。
   - 分页器推荐使用内含轻微斜纹的药丸槽 + 两端双环圆拨盘。
4. **卡片、材质与景深**：
   - 卡片、页签、输入框与键帽推荐使用 `2px–4px` 克制微圆角。
   - 景深优先通过**混凝土/炭灰色阶差**、`1px` 细线、**居中柔和环境影**（`0 6px 20px rgba(0,0,0,0.06)` / `0 0 8px rgba(0,0,0,0.15)`）以及浮层轻度磨砂（`backdrop-filter: blur(5–12px)`）来建立。
   - `-45deg` 微斜纹（`.ef-surface-stripe`）相比外扩偏移投影，更推荐**齐平内嵌于容器边界内部**（`inset: 0`，用于深色顶栏、表格 `<th>`、深色返回键或 `.ef-hallow-text` 镂空大字）。

### 第 3 步：字体排印（`Saira` 宽体轴 × 现代黑体）

终末地的辨识度很大一部分来自**宽体几何西文与干净现代黑体的排印对位**（详见 `references/tokens.md`）：

| 角色 | CSS 变量与推荐字体栈 | 排印用法 |
| :--- | :--- | :--- |
| **界面与数据 (`UI`)** | `--ef-font-ui: 'Saira', 'HarmonyOS Sans SC', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif` | 将 **Saira 可变字体（SIL OFL 1.1，`wdth 100%–125%`，`wght 400–800`，内置 32KB `assets/fonts/Saira-var.woff2`）** 置于字体链首位，承担西文、编号、字段、按钮与等宽数字（`tabular-nums`）；中文自然落至 `HarmonyOS Sans SC` / `Noto Sans SC` 或平台现代黑体。 |
| **长文阅读 (`Text`)** | `--ef-font-text: 'HarmonyOS Sans SC', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif` | 常规字重 `400`，中文保持自然字距，桌面正文 `14–15px`（行高 `1.55–1.6`），移动端正文 `≥ 15px`（行高 `1.6`），英文正文行高 `1.35–1.5`。 |
| **纯代码 (`Mono`)** | `--ef-font-mono: 'JetBrains Mono', 'SF Mono', 'Cascadia Mono', ui-monospace, monospace` | 用于代码与终端片段；业务数字、价格、日期与统计值更推荐交给 `Saira` + `112%` + `tabular-nums`，视觉更统一锐利。 |

- **两条核心宽度轴**：
  - `--ef-wide: 112%`：字段、编号、日期、表格数值、大号 KPI 数字、按钮。
  - `--ef-wider: 125%`：英文小眉标（`//` 前缀、全大写、字距 `+0.14em`）、章节英文副标、大字标（`800`、`-0.02em`）。

### 第 4 步：真实地质等高线与全站常态动效

1. **连续地质山体模型等高线（`assets/contours/terrain-engine.js`，~3 KB）**：
   - 相比手工绘制规则同心椭圆或少量平行弧线，更推荐用内置的 ~3 KB 连续山体模型（5 阶梯度 fBm + 脊状分形 + 两级域翘曲 + Marching Squares），按任意 `(cropX, cropY, zoom)` 实时裁切出带不规则山脊、鞍部、闭合峰环与自然图幅边缘的地质等高线（每 4 级加粗计曲线，透明度 `5%–14%`）。静态构建也可运行 `node assets/contours/draw-contours.mjs`。
   - **视觉克制预算**：每个视口推荐聚焦于 `1–2` 种工业纹样（如「地质等高线 + 1 条 1:1:4 三色细线」或「内嵌斜纹表头 + `+` 十字星」），把 45%–60% 空间留给开阔底面呼吸。
2. **全站常态阻尼机械动效（详见 `references/motion.md`）**：
   - 相比弹性过冲或生硬瞬切，更推荐全站一致采用**快出稳停的非弹性阻尼曲线**：
     - `primaryDecel`: `cubic-bezier(0.22, 1, 0.36, 1)`（抽屉、Bottom Sheet、卡片、按钮变形、列表入场）
     - `uiSnap`: `cubic-bezier(0.35, 0, 0.25, 1)`（Tab 与底部 Dock 滑块跟随、开关、筛选状态）
     - `heroScale`: `cubic-bezier(0.16, 1, 0.3, 1)`（命令面板 / 模态框从 `0.95 → 1` 稳健落定）
     - `curtainWipe`: `cubic-bezier(0.78, 0.14, 0.15, 0.86)`（水平幕布揭示与转场）
     - `bootCurtain`: `cubic-bezier(1, 0, 0.7, 1)`（品牌黄启动扫幕，适用于首屏开场或大模块转场）
   - **让动效融入日常交互**：Tab / 分段开关 / 底部 Dock 带滑块阻尼跟随；列表筛选带 `45–80ms` 轻错峰；关键 KPI 数值切换带平滑等宽滚动；抽屉与 Bottom Sheet 阻尼滑出；重要状态 Toast 带 3 脉冲 CRT 闪锁点火（`320–420ms` 稳定定格在 `opacity: 1`）；同时完整提供 `prefers-reduced-motion: reduce` 无障碍降级。

---

## 二、自检清单

- [ ] **双模态几何与比例**：常规按钮使用 `2→6px` 对称缩进变形 CTA；双环胶囊按钮保持紧凑比例（`≤ 248px`），通栏块级提交按钮采用矩形 `.ef-btn-morph--block`。
- [ ] **干净景深与材质**：以混凝土/炭灰色阶、1px 细线与居中柔和环境影构建层次；微斜纹齐平内嵌在容器边界内；地质等高线呈现真实不规则山脊与闭合峰环。
- [ ] **真实字体与字轴**：`Saira` 可变字体（`112%`/`125%`）已加载并作用于西文、眉标与 `tabular-nums` 数值，中文匹配干净现代黑体。
- [ ] **对比度与极性**：浅/深双极清晰可读，浅底强调文字对比度达到 WCAG 2.1 AA（`≥ 4.5:1`）。
- [ ] **全场景多端表现**：桌面、平板与手机（`390px`）均排版自然、无横向溢出；移动端触控热区 `≥ 44px` 且采用底部 Dock / Bottom Sheet。
- [ ] **常态动效与无障碍**：Tab 滑块、按钮变形、抽屉/弹窗、筛选错峰、开关与 Toast 均有连贯阻尼反馈；开启减少动态效果后内容立即完整可见。
- [ ] **真实业务文案**：标题、按钮与 `//` 英文眉标全部使用该产品的真实业务语言。

---

## 三、文件地图（按需查阅）

| 文件 | 内容 |
| :--- | :--- |
| `docs/design-system-spec.md` | 完整设计系统规范与参数参考 |
| `assets/tokens.json` | 平台无关全量设计 Token |
| `assets/endfield-primitives.css` & `assets/endfield.css` | 零框架依赖模块化 CSS 原语库（含内嵌 `Saira` `@font-face`） |
| `assets/fonts/Saira-var.woff2` & `Saira-OFL.txt` | 32 KB 开源可变字体（`wght 400–800`, `wdth 100%–125%`, SIL OFL 1.1） |
| `assets/contours/terrain-engine.js` & `draw-contours.mjs` | ~3 KB 运行时连续山体随机截取引擎 + 构建期地质等高线 SVG 生成器 |
| `assets/endfield-motion.js` / `fx.js` / `variant.js` | 阻尼机械动效辅助模块与极性/主题控制器 |
| `demo/index.html` | 通用产品四场景全量交互演示（官网、桌面工作台、移动 App、地形/字体/动效规范台） |
| `references/tokens.md` `components.md` `patterns.md` `motion.md` `variation.md` `rules.md` `research.md` `glossary.md` | 8 篇核心参考文档 |
| `references/platforms/{web,mobile-web,ios,android,flutter,miniprogram,cross-platform}.md` | 7 篇分平台工程指南 |
| `templates/` | 可组合 Web 起点模板与 Flutter 参考套件 |
