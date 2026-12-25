# 官方视觉观测与开源转译说明

本文件浓缩本设计系统的视觉来源依据与开源工程落地方案，完整参数与组件规范见 `docs/design-system-spec.md`。

## 1. 一手观测范围

1. **7 个鹰角 / Gryphline 官方线上生产站点**：国服/国际服主官网（`endfield.hypergryph.com` / `endfield.gryphline.com`）、新闻归档与文章详情、版本前瞻站（`version_briefing/latest`）、专题活动站（`voyage-to-the-stars`）、账号/创作者门户与充值中心（`topup.gryphline.com`），涵盖生产 CSS、交互脚本、SVG 装饰与纹理资产。
2. **森空岛官方终末地 Wiki 样式引擎**：`wiki.skland.com/endfield` 的明暗双套中性阶梯、属性与稀有度色阶以及 `cubic-bezier(0.35, 0, 0.25, 1)` 快切交互曲线。
3. **19 张官方实机 UI 截屏**：开发通讯与教学界面，覆盖白天混凝土画布 + 深炭外壳混排、紧凑双环胶囊确认键、`#FF7500` 45° 橙色菱形未读标、键帽提示、`[ ]` 单选框与 90° 正交科技树。

## 2. 五大核心特征与开源落地

| 维度 | 官方视觉特征 | 本 Skill 的开源工程落地 |
| :--- | :--- | :--- |
| **双模态几何** | 官网主 CTA 为 `2px` 微圆角（悬停舒展至 `6px`）配左竖条变形三角；实机高频确认键为紧凑 `9999px` 双环胶囊；图标键为 `50%` 纯圆；卡片与瓷砖为 `0–4px` | 提供 `.ef-btn-morph`（对称左标缩进）、`.ef-btn-pill`（默认紧凑 `min-width: 148px; max-width: 248px`）、`.ef-btn-morph--block` 与 `0–4px` 容器体系 |
| **材质与斜纹** | `-45deg` 细斜纹齐平内嵌于容器边界内部（表头、按钮或空槽位）；景深依赖中性明度差、1px 细线与居中柔和环境影 | 提供 `.ef-surface-stripe`（`inset: 0` 齐平内嵌）与明暗双极混凝土/深炭色阶 |
| **地质等高线** | 真实地图风格的闭合嵌套高程环与自然截断斜坡，以极低透明度衬托留白 | 提供 `~3 KB` 域翘曲脊状分形连续山体引擎 `assets/contours/terrain-engine.js`，支持按 `(cropX, cropY, zoom)` 无限随机截取 |
| **字族搭配** | 官方站点采用 `HarmonyOS Sans SC`（中文/UI）配商用宽体几何西文（`Novecento Sans Wide` / `Gilroy` / `HG DIN`） | 打包 32 KB 开源可变字体 **`Saira`（SIL OFL 1.1）** 并锁定宽体轴 **`112%`（字段/数字 + `tabular-nums`）与 `125%`（英文全大写眉标）**，中文优先衔接 `HarmonyOS Sans SC` / `Noto Sans SC` |
| **阻尼动效** | 实测高频采用 `cubic-bezier(0.22, 1, 0.36, 1)` 与 `(0.35, 0, 0.25, 1)`，搭配黄幕扫屏、3 脉冲 CRT 闪锁与 `SectionTitle` 二段回正 | 封装于 `assets/endfield-motion.js` 与 CSS 变量，覆盖日常交互并内置 `prefers-reduced-motion` 对等支持 |

## 3. 开源借鉴与原创边界

- **推荐借鉴**：空间留白节奏、双极混凝土/炭灰阶梯、双模态圆角比例、宽体西文 × 现代黑体排印结构、地质等高线算法与阻尼机械动效曲线。
- **保持原创**：在真实项目中使用开源字体（如本套件自带的 SIL OFL 1.1 `Saira` 与系统黑体）、用户自有品牌 Logo、真实业务图形与自然业务文案。
