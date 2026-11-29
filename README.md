# Desktop UI Kit

用于桌面设置页的 React 组件库。提供「默认（新）」「默认」「玻璃」三套外观，均可跟随系统切换明暗模式。

[组件手册](COMPONENTS.md)整理了 18 个公共组件的用法、状态、动效和测试入口。维护项目时可从[项目地图](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/PROJECT_MAP.md)查找对应文件。

## 本地预览

使用 Node.js 24.15+（24.x）或 26+。仓库为私有时，克隆前请先用有读取权限的 Git 账号登录。

```sh
git clone https://github.com/EthenGod/Desktop-UI-Kit.git
cd Desktop-UI-Kit
npm ci
npm run dev
```

打开终端显示的本地地址。预览从「玻璃」开始。样张的边缘会折射背后的条纹，移动或按下指针可以观察高光。在「排版试用」切换页签、拖动滑杆或展开参数，更改仅在本页生效。

## 接入 React 项目

要让 AI 迁移已有页面，可使用[AI 接入指南](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/AI_INTEGRATION.md)中的安装步骤、提示词和验收方法。

在已安装依赖的组件库根目录运行 `npm pack`，会生成 `ethengod-desktop-ui-kit-0.1.0.tgz`。在使用 React 19、React DOM 19 和 CSS 打包工具的项目中安装这个文件。下例假设两个项目位于同一级目录。

```sh
npm install "../Desktop-UI-Kit/ethengod-desktop-ui-kit-0.1.0.tgz"
```

在入口导入一次样式，用 `Theme` 包住设置区。弹窗和工具提示会沿用触发器所在的主题。

```tsx
import { useState } from 'react'
import { Panel, SettingRow, Switch, Theme } from '@ethengod/desktop-ui-kit'
import '@ethengod/desktop-ui-kit/styles.css'

export function Preferences() {
  const [enabled, setEnabled] = useState(true)

  return (
    <Theme theme="slate-indigo" mode="system">
      <Panel title="列表设置">
        <SettingRow title="显示条目说明">
          <Switch label="显示条目说明" checked={enabled} onCheckedChange={setEnabled} />
        </SettingRow>
      </Panel>
    </Theme>
  )
}
```

预览选项「默认（新）」「默认」「玻璃」依次对应 `gray-blue`、`slate-indigo`、`graphite-sky`。省略 `theme` 时使用「默认（新）」。`mode` 支持 `system`（默认）、`light` 和 `dark`。同一页面可以并排放置不同主题。自定义内容可使用 `--dk-surface`、`--dk-text`、`--dk-muted`、`--dk-border` 和 `--dk-accent` 与当前主题配色一致。

| | 默认（新） | 默认 | 玻璃 |
| --- | --- | --- | --- |
| 配色 | Gray 中性色、Blue 11 主按钮、Blue 9 开关 | Slate 中性色、Indigo 9 主按钮和开关 | Slate 中性色、蓝色操作控件和半透明折射表面 |
| 设置行 | 最小高度 40px，上下内距 8px | 最小高度 68px，上下内距 16px | 最小高度 52px，上下内距 12px |
| 窗口标题 | 24px | 24px | 26px |

三套外观共享 14 px 正文、12 px 辅文和 36×22 px 开关，均可使用居中对话框或右侧抽屉。「玻璃」抽屉以四角圆框悬浮，另外两套贴边显示。前两套按钮状态过渡为 150 ms，抽屉进入为 250 ms、退出为 200 ms，均响应系统的减少动态效果设置。[默认（新）浅色预览（1100px）](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/output/playwright/gray-blue-light.png) / [默认深色下拉菜单（320px）](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/output/playwright/slate-indigo-dark-narrow.png)

## 组件速查

| 用途 | 组件 |
| --- | --- |
| 主题与布局 | [Theme](COMPONENTS.md#theme)、[GlassSurface](COMPONENTS.md#glasssurface)、[Panel](COMPONENTS.md#panel)、[SettingRow](COMPONENTS.md#settingrow)、[Tabs](COMPONENTS.md#tabs)、[Disclosure](COMPONENTS.md#disclosure) |
| 操作 | [Button](COMPONENTS.md#button)、[Switch](COMPONENTS.md#switch) |
| 表单 | [TextField](COMPONENTS.md#textfield)、[SelectField](COMPONENTS.md#selectfield)、[SegmentedControl](COMPONENTS.md#segmentedcontrol)、[RangeField](COMPONENTS.md#rangefield) |
| 反馈 | [Badge](COMPONENTS.md#badge)、[Notice](COMPONENTS.md#notice)、[Skeleton](COMPONENTS.md#skeleton) |
| 滚动与浮层 | [ScrollArea](COMPONENTS.md#scrollarea)、[Dialog](COMPONENTS.md#dialog)、[Tooltip](COMPONENTS.md#tooltip) |

## 构建与测试

```sh
npm run typecheck
npm test
npm run build
```

`dist/` 包含 ESM、TypeScript 声明和样式表。直接用 Edge 或 Chrome 打开 `preview-dist/Desktop-UI-Kit-Preview.html` 即可离线试用，也可将 `preview-dist/` 部署到静态服务器。

## 技术与许可

配色使用 Radix Colors。选择框保留原生表单行为，支持 `appearance: base-select` 的浏览器会按主题绘制菜单。滚动区使用原生视口，Base UI 提供可拖动的滚动条，以及按钮、开关、工具提示和模态浮层的交互行为。项目采用 GPL-3.0-only。[项目许可](LICENSE) / [第三方许可](THIRD-PARTY.md)
