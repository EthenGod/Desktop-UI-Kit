# 项目地图

使用组件从 [组件手册](COMPONENTS.md) 开始。维护组件从 `src/components/` 下同名的实现和样式开始。`src/index.ts` 是公共包入口，交互预览也从这个入口导入。

## 目录树

路径以仓库根目录为起点。下列文件纳入版本控制。

```text
.                       # 根目录存放项目说明、依赖清单和构建配置。
├── src/                # 实现组件库，提供公共导出、主题和样式入口。
│   ├── components/     # 按用途放置组件实现及配套样式。
│   │   ├── button.tsx
│   │   ├── button.css
│   │   ├── layout.tsx
│   │   ├── layout.css
│   │   ├── switch.tsx
│   │   ├── switch.css
│   │   ├── fields.tsx
│   │   ├── fields.css
│   │   ├── segmented-control.tsx
│   │   ├── segmented-control.css
│   │   ├── feedback.tsx
│   │   ├── feedback.css
│   │   ├── scroll-area.tsx
│   │   ├── scroll-area.css
│   │   ├── overlays.tsx
│   │   ├── overlays.css
│   │   ├── tabs.tsx
│   │   ├── tabs.css
│   │   ├── disclosure.tsx
│   │   ├── disclosure.css
│   │   ├── range-field.tsx
│   │   ├── range-field.css
│   │   ├── glass-range.tsx
│   │   ├── glass-runtime.js
│   │   ├── glass-runtime.d.ts
│   │   ├── glass-surface.tsx
│   │   ├── glass-surface.css
│   │   └── class-name.ts
│   ├── index.ts
│   ├── components.tsx
│   ├── theme.tsx
│   ├── theme.css
│   └── styles.css
├── preview/            # 用完整的设置页演示组件组合、交互和窄窗布局。
│   ├── main.tsx
│   ├── type-sample.tsx
│   └── preview.css
├── scripts/            # 将预览的脚本、样式和许可证合成离线 HTML。
│   └── offline-preview.mjs
├── tests/              # 按组件模块验证状态、表单行为、键盘操作和主题。
│   ├── button.test.tsx
│   ├── layout.test.tsx
│   ├── switch.test.tsx
│   ├── fields.test.tsx
│   ├── segmented-control.test.tsx
│   ├── feedback.test.tsx
│   ├── scroll-area.test.tsx
│   ├── overlays.test.tsx
│   ├── tabs.test.tsx
│   ├── disclosure.test.tsx
│   ├── range-field.test.tsx
│   ├── glass-surface.test.tsx
│   └── theme.test.tsx
├── output/             # 存放本地预览验收资料。
│   └── playwright/     # 保留项目文档引用的主题截图。
│       ├── gray-blue-light.png
│       ├── slate-indigo-dark-narrow.png
│       └── graphite-sky-dark.png
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.lib.json
├── vite.config.ts
├── vite.lib.config.ts
├── .gitignore
├── AGENTS.md
├── README.md
├── AI_INTEGRATION.md
├── COMPONENTS.md
├── HANDOFF.md
├── PROJECT_MAP.md
├── LICENSE
└── THIRD-PARTY.md
```

## 常见改动入口

| 想改什么 | 从哪里开始 |
| --- | --- |
| 单个组件的行为或样式 | 在[组件手册](COMPONENTS.md)按组件名找到实现、样式和测试。表单控件共用 `fields`，标记、提示和骨架共用 `feedback`，对话框和工具提示共用 `overlays`。 |
| 用 AI 将组件库接入已有 React 项目 | 按[AI 接入指南](AI_INTEGRATION.md)选定试点页、安装固定的 tar 包并验收交互。 |
| 改公开属性或新增导出 | 先改组件模块，再核对[组件导出清单](src/components.tsx)和[包入口](src/index.ts)。运行类型检查，并按 [README](README.md#接入-react-项目) 安装本地 tar 包验证。 |
| 玻璃的折射、高光与按压反馈 | [材质脚本](src/components/glass-runtime.js)管理尺寸相关的折射图、光层、按压和回弹。[表面与选中层](src/components/glass-surface.tsx)、[滑杆](src/components/glass-range.tsx)和[样式](src/components/glass-surface.css)负责各控件的呈现。[测试](tests/glass-surface.test.tsx)覆盖嵌套主题。 |
| 三套主题的颜色、尺寸或动效时长 | 改[主题变量](src/theme.css)。[Theme](src/theme.tsx) 负责作用范围和随系统切换。[公共样式入口](src/styles.css) 汇总各组件样式，最后处理窄窗、减少动态效果和系统高对比度。 |
| 预览的组合方式或窄窗布局 | 改[示例状态](preview/main.tsx)、[排版试用](preview/type-sample.tsx)或[页面布局](preview/preview.css)。共享控件的外观放在各自的组件样式里。标题和页面语言在 [HTML 入口](index.html)。 |
| 验证真实交互 | `npm run build:preview` 后打开 `preview-dist/Desktop-UI-Kit-Preview.html`。[组件手册](COMPONENTS.md)给出每个组件的操作入口，[验收记录](HANDOFF.md)列出抽屉、滚动和加载动效的检查要点。 |
| 改包清单、类型或构建产物 | 从 [package.json](package.json) 和[依赖锁文件](package-lock.json)开始。[库构建](vite.lib.config.ts)输出 ESM 与 CSS，[声明配置](tsconfig.lib.json)输出类型。[预览构建](vite.config.ts)和[离线打包脚本](scripts/offline-preview.mjs)输出网页。基础类型配置见 [tsconfig.json](tsconfig.json)。 |
| 更新接入说明、截图或署名 | 改 [README](README.md) 和相应的[组件手册](COMPONENTS.md)条目。在当前分支打开[玻璃排版截图](output/playwright/graphite-sky-dark.png)核对预览。截图文件名需要符合[忽略规则](.gitignore)。许可见[项目许可](LICENSE)和[第三方许可](THIRD-PARTY.md)。 |

移动文件后，用 `git ls-files` 核对目录树和链接。
