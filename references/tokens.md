# Token 规范：双极色彩、字体轴与几何尺度

全部平台无关数值定义在 `assets/tokens.json`（逻辑像素），Web CSS 变量定义在 `assets/endfield-primitives.css`（`--ef-*` 前缀）。

## 1. 双极混凝土与炭灰表面体系

终末地以**白天工业混凝土（Light Concrete）**与**黑夜深炭黑（Dark Charcoal）**为双底座，推荐根据内容任务在同一界面内灵活组合（深炭外壳嵌浅混凝土画布，或长页浅/深章节交替）。

### 白天混凝土（`[data-ef-polarity="light"]`，默认）

| Token | Hex | 推荐用途 | 可读性说明 |
| :--- | :--- | :--- | :--- |
| `--ef-bg-0` | `#FFFFFF` | 纯白浮起卡片、工作表、模态框底 | — |
| `--ef-bg-1` | `#FAFAFA` | Hero 浅画布、触感分页拨盘面 | — |
| `--ef-bg-2` | `#F2F2F2` | 默认浅色混凝土主画布 | — |
| `--ef-bg-3` | `#E6E6E6` | 分页药丸槽、标签底、次级静音区 | — |
| `--ef-bg-4` | `#D9D9D9` | 章节箭头滑块、印刷三色条配对灰 | — |
| `--ef-bg-5` | `#CFCFCF` | 重混凝土分隔带与台面底 | — |
| `--ef-ink-1` / `--ef-ink-2` | `#191919` / `#292929` | 主标题、核心正文（16:1–18:1） | WCAG AAA |
| `--ef-ink-3` / `--ef-ink-4` | `#5E5E5E` / `#6B6B6B` | 次级标签、辅助说明字（≥ 4.5:1） | WCAG AA |
| `--ef-yellow-ink` | `#6E5600` | **浅底校准强调墨色**（白底 7.01:1，灰底 6.27:1） | 相比浅底直接用亮黄文字，深赭墨色可读性大幅提升 |

### 黑夜深炭（`[data-ef-polarity="dark"]`）

| Token | Hex | 推荐用途 |
| :--- | :--- | :--- |
| `--ef-bg-0`..`bg-3` | `#101010` / `#141414` / `#171717` / `#191919` | 黑曜石底层、深黑基底、深色主画布 |
| `--ef-bg-4`..`bg-6` | `#212121` / `#2C2D2E` / `#383838` | 抬升面板、深色条目、深色按钮默认态 |
| `--ef-ink-1`..`ink-4` | `#FFFFFF` / `#EEEEEE` / `#BFBFBF` / `#8C8C8C` | 标题、正文、次级、辅助字（均达 WCAG AA） |
| `--ef-yellow-ink` | `#FFFA00` | 深底高亮强调文字与指示线（15.8:1） |

### 品牌黄与行业软件主题调制

- **默认终末地黄**：主标与高光 `#FFFA00`；实心 CTA 三态 `#F2E200`（默认）→ `#F2E861`（悬停）→ `#918800`（按下），按钮文字恒为深炭 `#191919`。
- **软件主题适配（`[data-ef-domain]`）**：可根据产品行业将主强调色调制为出版暖金（`#FFE36B / #F1CA41`）、云算青蓝（`#00D4FF / #00A8CC`）或工程橙（`#FF7A00 / #F06A00`），同步保持亮底文字墨色 `--ef-yellow-ink` ≥ `4.5:1` 与完整的混凝土/炭灰双极底座。
- **1:1:4 印刷三色对位条**：`#FF00F0`（1）: `#FFFA00`（1）: `#00FFA2`（4），高 `2–4px`，每视口建议点缀 1–2 处。
- **语义色**：信息 `#1CB7F0`（暗 `#33C2FF`）、成功 `#7DCB1A`（暗 `#B4D945`）、警告 `#E1BD00`（暗 `#FFCC00`）、错误 `#F95A5E`（按钮填充经 AA 校准为 `#C92A30`）、未读菱形 `#FF7500`。

---

## 2. 字体体系：`Saira` 可变宽体 × 现代黑体

基于官方 `HarmonyOS Sans SC` + 宽体几何西文的排印气质，开源跨端方案推荐使用 **Saira 可变字体（SIL OFL 1.1）+ 现代黑体** 的三角色配置：

| 角色 | CSS 变量 | 推荐字体栈 | 宽度轴与字重建议 |
| :--- | :--- | :--- | :--- |
| **界面与数据** | `--ef-font-ui` | `'Saira', 'HarmonyOS Sans SC', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif` | **Saira 置于首位**，通过 `assets/fonts/Saira-var.woff2`（32 KB，`wght 400–800`，`wdth 100%–125%`）提供宽体几何西文与等宽数字；中文自然落至干净现代黑体。 |
| **长文阅读** | `--ef-font-text` | `'HarmonyOS Sans SC', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif` | 字重 `400`，中文保持自然字距；桌面正文 `14–15px`（行高 `1.55–1.6`），移动端正文 `≥ 15px`（行高 `1.6`），英文正文行高 `1.35–1.5`。 |
| **纯代码** | `--ef-font-mono` | `'JetBrains Mono', 'SF Mono', 'Cascadia Mono', ui-monospace, monospace` | 面向代码与命令行片段；业务数字、价格、日期与计数更推荐使用 `Saira` + `112%` + `tabular-nums`。 |

### 两条宽度轴

- `--ef-wide: 112%`：字段、编号、日期、表格数值、大号 KPI、按钮（配合 `tabular-nums`）。
- `--ef-wider: 125%`：英文小眉标（`//` 前缀、全大写、字距 `+0.14em`）、章节英文副标、大字标（`800`、字距 `-0.02em`）。

---

## 3. 双模态圆角、按钮尺度与阴影

| Token | 数值 | 适用控件与比例建议 |
| :--- | :--- | :--- |
| `--ef-radius-sharp` | `0px` | 全出血分区、表格行、正交蓝图分割线 |
| `--ef-radius-micro` | `2px` | `.ef-btn-morph` 静止态、键帽、页签、筛选标签、科技节点 |
| `--ef-radius-card` | `4px` | 常规卡片、数据容器、稀有度格、输入框 |
| `--ef-radius-hover` | `6px` | `.ef-btn-morph` 悬停柔和过渡态 |
| `--ef-radius-pill` | `9999px` | `.ef-btn-pill` 双环胶囊确认键（推荐 `min-width: 148px; max-width: 248px` 保持精致比例）、分页器药丸槽、移动端底部 Dock |
| `--ef-radius-circle` | `50%` | 关闭、返回、展开、加减等纯圆图标按钮 |
| `--ef-shadow-ambient` | `0 6px 20px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04)` | 浅色卡片居中柔和环境影 |
| `--ef-shadow-card` | `0 0 8px rgba(0,0,0,0.15)` | 浮起卡片与药丸浮岛阴影 |
