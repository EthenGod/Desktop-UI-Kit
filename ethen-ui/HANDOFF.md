# 维护交接

## 当前边界

独立 React 包位于原仓库的 `ethen-ui/`，不是旧组件的破坏式升级。包名 `@ethengod/ui`，首版 0.1.0，私有 tar 安装，尚未在 npm 发布。根项目仍可独立使用。实际验证以 `VALIDATION.md` 为准。

## 已确认的实现经验

1. HeroUI v3 保留复合 API。RadioGroup 没有 `.Item`，应导出并使用 Radio。不能混用 v2 的 Provider 或旧 props。
2. 弹层通过最近 Theme 的 React Aria PortalProvider 落在同一主题根。不要对该根或祖先施加 transform/filter。Drawer.Content 是全屏定位层，宽度设置在 Drawer.Dialog。
3. HeroUI disabled/pending 的 CSS 含 `pointer-events:none`。无 CSS 的 jsdom 人为给禁用按钮发送 pointer 事件并立即启用，会产生浏览器中不可达的路径。保持键盘和原生禁用测试，再用有实际样式的浏览器检查启用后的首击。
4. Motion、glass、layout 必须继续使用独立 JS 入口。不能只看入口 import 判断包体；将 tar 真正装到消费者项目，并检查生产构建实际保留的模块。
5. 原玻璃算法与材质位于独立作用域。保留原始颜色和运行时，不把 HeroUI 控件伪装为旧 dk 控件。玻璃实验效果仍需按目标 WebView 验收。
6. 动效响应系统与 Theme，退出内容不能留在 Tab 序列，装饰循环在离屏/隐藏时停止。维护时验证清理函数和重复挂载。
7. catalog 数据定义在 `scripts/catalog-data.mjs`。修改公开导出后，运行 `build:catalog` 和 `check:catalog`，后者比较真实构建入口，不能只验证 JSON 格式。
8. registry 清单使用官方 schema；先安装私有 tar，再采用其中的规则与设置模板。registry 不是已经托管的公共服务。
9. preview 是组件包的演示，不负责真实持久化。SettingsStarter 的 save 回调由应用传入；失败保留输入，成功才推进已保存快照。
10. Theme 中要在当前作用域重绑 HeroUI 直接读取的 `--border-width-field`、`--radius-field`、`--color-field` 和 `--color-field-hover`。仅覆盖它们在 document 根上已经解析过的来源变量，会使局部字段边框/背景保持旧值。玻璃新增作用域前缀使用 `:where()`，保持原材质规则的优先级。

## 日常改动

- 先看 AGENTS.md → PROJECT_MAP.md → 对应源码与类型。
- 修复具体行为时添加能观察用户结果的验证；不要增加重复实现细节的测试。
- 改源组件同步来源说明和必要许可，不覆盖原有声明。
- 改页面结构后检查宽窄布局、键盘、明暗与减少动画。
- 包版本变化后重新打包、独立安装并更新 VALIDATION.md，不凭开发预览替代消费者检查。

## 可以继续扩展

后续按真实项目需求加入数据表格、日期字段、菜单和通知组合；先写用途与状态契约，再评估采用现有 HeroUI 组件或新的来源。首版不建立第二套基础 Button/Input/Modal，不批量收录只有视觉展示的特效。
