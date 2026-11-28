# 项目导航

- 公共导出在 `src/index.ts` 和 `src/components.tsx`。各组件的实现与样式在 `src/components/`。
- 主题范围和变量在 `src/theme.tsx`、`src/theme.css`。公共样式入口是 `src/styles.css`。
- 预览页面在 `preview/`。每个组件模块的回归测试在 `tests/`。

组件的使用场景、状态、动效和测试入口见[组件手册](COMPONENTS.md)。目录变动时同步更新[项目地图](PROJECT_MAP.md)。

运行 `npm run typecheck`、`npm test` 和 `npm run build` 检查改动。修改交互时直接打开 `preview-dist/Desktop-UI-Kit-Preview.html` 检查交付效果。已有验收经验见 [HANDOFF.md](HANDOFF.md)。
