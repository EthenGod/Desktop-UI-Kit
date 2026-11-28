# 离线预览验收

从 `preview-dist/Desktop-UI-Kit-Preview.html` 直接打开构建产物。开发页和单元测试不会经过同一套 CSS 压缩。

居中位移只写在 `.dk-dialog[data-variant="dialog"]` 上。曾在公共规则中设置 `translate: -50% -50%`，再在抽屉上同时使用 `translate: none` 和 `transform`。压缩后归零声明消失，抽屉向左上方偏移了自身宽高的一半。

修改浮层动效后，检查宽窗和窄窗中抽屉右边缘是否贴窗，进入途中按 Esc 是否连续退回。把窗口调矮，再确认滚动正文时标题和关闭按钮仍在视口内。
