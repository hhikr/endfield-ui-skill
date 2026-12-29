<div align="center">

# endfield-ui-skill

**面向 AI Coding Agent 与多端开发者的《明日方舟：终末地》瑞士工业精密设计系统 Skill**

[![Release](https://img.shields.io/github/v/release/hhikr/endfield-ui-skill?style=flat-square&color=191919&labelColor=F2E200&label=release)](https://github.com/hhikr/endfield-ui-skill/releases/latest)
[![Stars](https://img.shields.io/github/stars/hhikr/endfield-ui-skill?style=flat-square&logo=github&logoColor=191919&color=191919&labelColor=F2E200)](https://github.com/hhikr/endfield-ui-skill/stargazers)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-SKILL.md-191919?style=flat-square&labelColor=E6E6E6)](SKILL.md)
[![Platforms](https://img.shields.io/badge/platforms-Web_%7C_iOS_%7C_Android_%7C_Flutter_%7C_MiniProgram-555?style=flat-square)](references/platforms/web.md)
[![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial-555?style=flat-square)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/hhikr/endfield-ui-skill?style=flat-square&color=555)](https://github.com/hhikr/endfield-ui-skill/commits/main)

[快速安装](#快速安装) · [核心特性](#核心特性) · [本地体验与样张](#本地体验与样张) · [文档与资产](#文档与资产) · [许可](#许可)

</div>

---

An open [Agent Skills](https://agentskills.io) package for building authentic, non-templated UI inspired by *Arknights: Endfield* (明日方舟：终末地) across real-world software products — web, mobile web, desktop consoles, iOS, Android, Flutter, React Native, and mini programs. Uses no game assets.

> 非官方项目，界面设计语言受《明日方舟：终末地》启发，与游戏及其开发商无关，不包含任何官方版权美术素材或专有字体文件。

## 核心特性

| | |
| --- | --- |
| **双极混凝土与炭灰架构** | 白天工业混凝土（`#FFFFFF`–`#CFCFCF`）与深炭黑（`#101010`–`#383838`）双底座，支持同屏混合极性（深炭外壳 + 浅色工作表）、长页浅/深章节交替，以及按产品行业平滑调制主强调色（并自动校准浅底 WCAG 2.1 AA 文字墨色）。 |
| **双模态几何与比例细节** | `2px → 6px` 对称缩进左竖条变形三角 CTA（`.ef-btn-morph`）、紧凑硬件感 `9999px` 双环胶囊确认键（`.ef-btn-pill`，`148–248px`）、通栏矩形块按钮（`.ef-btn-morph--block`）、`50%` 纯圆工具键、`2px–4px` 锐利卡片，以及容器边界内齐平 `-45deg` 微斜纹（`.ef-surface-stripe`）。 |
| **~3 KB 连续地质等高线引擎** | 内置 [`assets/contours/terrain-engine.js`](assets/contours/terrain-engine.js)（5 阶梯度 fBm + 脊状分形 + 两级域翘曲 + Marching Squares），按任意 `(cropX, cropY, zoom)` 实时随机截取真实不规则山脊、鞍部与闭合峰环。 |
| **`Saira` 可变宽体轴 × 现代黑体** | 内置 32 KB [`assets/fonts/Saira-var.woff2`](assets/fonts/Saira-var.woff2)（SIL OFL 1.1，`wght 400–800`、`wdth 100%–125%`、`tnum`），以 `112%` 排布字段、编号与等宽数值，`125%` 排布英文全大写眉标与字标；中文自然衔接 `HarmonyOS Sans SC` / `Noto Sans SC` 或平台现代黑体。 |
| **全场景多端自适应** | 按设备尺寸（Desktop / Tablet / Mobile）、操作系统（macOS `⌘` / Windows `Ctrl` / iOS & Android 触控）、昼夜极性与软件主题色自然演化，移动端自动收敛为底部磨砂胶囊 Dock 与 Bottom Sheet。 |
| **常态阻尼机械动效** | 快出稳停非弹性缓动曲线（`cubic-bezier(0.22,1,0.36,1)` / `(0.35,0,0.25,1)` / `(0.16,1,0.3,1)`）贯穿 Tab 滑块、按钮变形、抽屉/弹窗、筛选错峰、KPI 数字滚动与 3 脉冲 CRT 闪锁通知，内置 `prefers-reduced-motion` 无障碍对等降级。 |

## 快速安装

这是一个标准的 [Agent Skills](https://agentskills.io) 包（根目录 [`SKILL.md`](SKILL.md)），不绑定单一 Agent，按你的工具挑一种方式即可：

**通用：skills CLI（推荐）**，一条命令安装给本机已有的 Agent（Claude Code、Codex、Cursor、Gemini CLI、GitHub Copilot 等）：

```sh
npx skills add hhikr/endfield-ui-skill
npx skills add hhikr/endfield-ui-skill -a codex   # 也可指定单个 agent，例如 claude-code / codex / cursor
```

**Claude Code**

```sh
git clone https://github.com/hhikr/endfield-ui-skill ~/.claude/skills/endfield-ui   # 全局可用
# 或放进单个项目：<项目>/.claude/skills/endfield-ui/
```

**OpenAI Codex**（CLI、IDE 插件、桌面版）

```sh
git clone https://github.com/hhikr/endfield-ui-skill ~/.agents/skills/endfield-ui   # 全局可用
# 或放进单个项目：<项目>/.agents/skills/endfield-ui/
```

装好后直接说「做成终末地风格」或使用 `$endfield-ui` 点名调用；[`agents/openai.yaml`](agents/openai.yaml) 已配置好名称、简介与主题色。

**其他 Agent / 规则文件工具**（`AGENTS.md`、`.cursorrules`、`GEMINI.md` 等）：将仓库放进项目（如 `vendor/endfield-ui/`），在规则文件中加入一行：

```md
做界面时，先读 vendor/endfield-ui/SKILL.md，按其中的步骤与资产约定实现；所需参考文档与素材都在同一目录。
```

## 本地体验与样张

在仓库根目录启动任意静态服务即可体验四场景交互演示与各套起点模板：

```bash
python3 -m http.server 8080
# 或 npx http-server -p 8080
```

| 页面 | 内容 |
| --- | --- |
| [`demo/index.html`](demo/index.html) | **通用产品四场景实时适配演示**：产品官网、桌面工作台、移动 App 与地形/字体/动效规范台，支持实时切换视口、系统、昼夜极性与行业主题色 |
| [`demo/generated/demo-desktop-macos-dark.html`](demo/generated/demo-desktop-macos-dark.html) | **跨环境样张 · macOS 深炭控制台**：AI 推理网关与边缘路由调度台（单文件自包含，可直接浏览器打开） |
| [`demo/generated/demo-mobile-ios-light.html`](demo/generated/demo-mobile-ios-light.html) | **跨环境样张 · iOS 390px 浅色 App**：家庭光储微电网控制 App（单文件自包含，可直接浏览器打开） |
| [`demo/generated/demo-web-editorial-gold.html`](demo/generated/demo-web-editorial-gold.html) | **跨环境样张 · Windows 暖金出版门户**：宏观研究与基础设施数字年刊（单文件自包含，可直接浏览器打开） |
| [`templates/`](templates/) | 4 套可组合 Web 起点模板（着陆页 / 桌面控制台 / 移动 App / 高调白文档）与 Flutter 参考套件（`templates/flutter/`） |

## 文档与资产

Agent 触发时先读 [`SKILL.md`](SKILL.md)，其余文档按需读取，保持上下文轻盈。

**核心规范与参考**

| 文件 | 内容 |
| --- | --- |
| [`SKILL.md`](SKILL.md) | Agent Skill 主入口：四步法、几何比例、排印轴、地形与动效指引、自检清单 |
| [`docs/design-system-spec.md`](docs/design-system-spec.md) | 完整设计系统工程总规范 |
| [`references/tokens.md`](references/tokens.md) | 浅/深双极色阶、行业主题色、WCAG AA 对比度、`Saira` 可变宽度轴与字号行高 |
| [`references/components.md`](references/components.md) | 按钮（变形 / 双环胶囊 / 通栏块 / 纯圆）、内嵌微斜纹、三色条、表格、分页器与瞄准框 |
| [`references/patterns.md`](references/patterns.md) | 6 大真实软件通用布局原型与留白节奏 |
| [`references/motion.md`](references/motion.md) | 5 条阻尼缓动曲线、时长错峰预算、常态交互动效与 `prefers-reduced-motion` |
| [`references/variation.md`](references/variation.md) | 固定视觉骨架与 6 大可调场景维度（含新组件推演方法） |
| [`references/rules.md`](references/rules.md) | 常见视觉取舍与推荐对照表 |
| [`references/research.md`](references/research.md) | 一手视觉观测摘要与开源转译说明 |
| [`references/glossary.md`](references/glossary.md) | 设计系统内部术语与产品自然文案对照 |

**分平台指南与即用资产**

| 目录 / 文件 | 内容 |
| --- | --- |
| [`references/platforms/`](references/platforms/web.md) | 7 篇平台落地指南：`web` · `mobile-web` · `ios` · `android` · `flutter` · `miniprogram` · `cross-platform` |
| [`assets/tokens.json`](assets/tokens.json) | 平台无关全量设计 Token |
| [`assets/endfield-primitives.css`](assets/endfield-primitives.css) & [`endfield.css`](assets/endfield.css) | 零框架依赖模块化 CSS 原语与完整样式入口 |
| [`assets/fonts/Saira-var.woff2`](assets/fonts/Saira-var.woff2) | 32 KB 开源可变字体（`wght 400–800`, `wdth 100%–125%`, SIL OFL 1.1） |
| [`assets/contours/terrain-engine.js`](assets/contours/terrain-engine.js) & [`draw-contours.mjs`](assets/contours/draw-contours.mjs) | ~3 KB 运行时连续山体截取引擎 + 构建期地质等高线 SVG 生成器 |
| [`assets/endfield-motion.js`](assets/endfield-motion.js) · [`fx.js`](assets/fx.js) · [`variant.js`](assets/variant.js) | 阻尼机械动效封装与极性/行业主题控制器 |

## 许可

仓库中本项目有权授权的代码、Token、Web 素材（`assets/`）与模板组件（`templates/`，第三方内容除外）采用 [PolyForm Noncommercial License 1.0.0](LICENSE)：可以按许可用于非商业项目、修改和再分发，分发时请保留许可文本或其链接及声明；此许可不允许商业使用。

- [`assets/fonts/Saira-var.woff2`](assets/fonts/Saira-var.woff2) 与 `templates/flutter/fonts/Saira.ttf` 为 [Saira](https://github.com/Omnibus-Type/Saira)，继续适用 [SIL Open Font License 1.1](assets/fonts/Saira-OFL.txt)。
- 本仓库不包含任何游戏官方版权美术素材或专有字体文件；示例中的产品名称与数据均为虚构。

## 支持这个项目

如果 `endfield-ui-skill` 对你的项目或 AI 编程工作流有帮助，欢迎点个 Star！有任何建议、跨端适配需求或实际落地案例，也欢迎提交 Issue 或 PR 一起完善。

[![Stars](https://img.shields.io/github/stars/hhikr/endfield-ui-skill?style=flat-square&logo=github&logoColor=191919&color=191919&labelColor=F2E200)](https://github.com/hhikr/endfield-ui-skill/stargazers)
[![Issues](https://img.shields.io/github/issues/hhikr/endfield-ui-skill?style=flat-square&color=555)](https://github.com/hhikr/endfield-ui-skill/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-191919?style=flat-square&labelColor=F2E200)](https://github.com/hhikr/endfield-ui-skill/pulls)

<a href="https://star-history.com/#hhikr/endfield-ui-skill&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=hhikr/endfield-ui-skill&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=hhikr/endfield-ui-skill&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=hhikr/endfield-ui-skill&type=Date" width="560" />
  </picture>
</a>
