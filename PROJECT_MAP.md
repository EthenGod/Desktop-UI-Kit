# 项目地图

组件库的公共接口从 `src/index.ts` 导出。交互预览使用同一套源码，示例数据和页面布局放在 `preview/`。

## 目录树

下面列出纳入版本控制的文件。路径以仓库根目录为起点。

```text
.                   # 根目录存放项目说明、依赖清单和构建配置。
├── src/            # 实现组件、主题和样式，并导出公共接口。
│   ├── index.ts
│   ├── components.tsx
│   ├── theme.tsx
│   └── styles.css
├── preview/        # 用交互示例展示组件的用法和外观。
│   ├── main.tsx
│   └── preview.css
├── scripts/        # 将构建好的预览和许可证合为一个离线文件。
│   └── offline-preview.mjs
├── tests/          # 验证组件交互、键盘操作和主题切换。
│   ├── components.test.tsx
│   └── theme.test.tsx
├── output/         # 存放预览验收产生的文件。
│   └── playwright/ # 保存浏览器验收截图，供 README 展示。
│       ├── gray-blue-light.png
│       └── slate-indigo-dark-narrow.png
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.lib.json
├── vite.config.ts
├── vite.lib.config.ts
├── .gitignore
├── README.md
├── HANDOFF.md
├── PROJECT_MAP.md
├── LICENSE
└── THIRD-PARTY.md
```

## 常见改动入口

| 想改什么 | 从哪里开始 |
| --- | --- |
| 组件属性、键盘操作或浮层 | 在[组件实现](src/components.tsx)修改行为，核对[公共导出](src/index.ts)，用[交互测试](tests/components.test.tsx)验证。 |
| 主题颜色、间距、圆角或动效 | 修改[组件样式](src/styles.css)。主题范围和随系统切换的逻辑在[主题组件](src/theme.tsx)，对应[主题测试](tests/theme.test.tsx)。 |
| 预览文案、示例状态或窄窗排版 | 修改[预览入口](preview/main.tsx)和[预览样式](preview/preview.css)。页面标题和语言在[HTML 入口](index.html)。 |
| 构建或发布包内容 | 从[包入口、文件清单与 npm 脚本](package.json)开始。库的 ESM 和 CSS 由[库构建配置](vite.lib.config.ts)生成，声明文件由[库类型配置](tsconfig.lib.json)生成。预览使用[预览构建配置](vite.config.ts)，[离线打包脚本](scripts/offline-preview.mjs)将脚本、样式和许可写入单文件 HTML。 |
| 依赖或类型检查 | npm 安装时同步更新[依赖锁文件](package-lock.json)。源码、预览和测试共用[TypeScript 配置](tsconfig.json)。 |
| 使用说明、截图或署名 | 更新[中文用法](README.md)。替换展示截图时检查 README 链接与[忽略规则](.gitignore)中的文件名。许可证见[项目许可](LICENSE)和[第三方许可](THIRD-PARTY.md)。 |

运行 `npm run dev` 可以试用预览。`npm test` 执行交互和主题回归，`npm run typecheck` 检查类型。`npm run build` 将组件库写入 `dist/`，将可部署的预览写入 `preview-dist/`。

移动文件或调整入口时，同步更新上面的目录树和链接。可用 `git ls-files` 对照仓库实际收录的路径。
