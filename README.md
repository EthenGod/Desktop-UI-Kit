# Desktop UI Kit

ChatGPT Launcher 与 AudioSwitch（声间）的 React 组件库。同一组按钮、设置行、表单和浮层可切换两套外观，也可跟随系统明暗模式。

## 本地预览

使用 Node.js 24.15+（24.x）或 26+，以及有此私库读取权限的 Git 账号。

```sh
git clone https://github.com/EthenGod/Desktop-UI-Kit.git
cd Desktop-UI-Kit
npm ci
npm run dev
```

打开终端显示的本地地址。预览里的设置只保存在当前页面内。

## 接入 React 项目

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
    <Theme theme="audio" mode="system">
      <Panel title="启动选项">
        <SettingRow title="登录时启动" description="下次登录后生效">
          <Switch label="登录时启动" checked={enabled} onCheckedChange={setEnabled} />
        </SettingRow>
      </Panel>
    </Theme>
  )
}
```

`theme` 支持 `launcher`（默认）和 `audio`。`mode` 支持 `system`（默认）、`light` 和 `dark`。同一页面可以并排放置不同主题。自定义内容可使用 `--dk-surface`、`--dk-text`、`--dk-muted`、`--dk-border` 和 `--dk-accent` 与当前主题配色一致。

| | ChatGPT Launcher | AudioSwitch |
| --- | --- | --- |
| 配色 | Gray 中性色、Blue 11 主按钮、Blue 9 开关 | Slate 中性色、Indigo 9 主按钮和开关 |
| 设置行 | 最小高度 40px，上下内距 8px | 最小高度 68px，上下内距 16px |
| 窗口标题 | 24px | 20px |
| 浮层 | 16px 圆角居中对话框 | 贴右边缘的抽屉，最宽 480px |

两套外观共享 14px 正文、12px 辅文、36×22px 开关，以及 150ms 反馈、250ms 进入、200ms 退出的动效时长。[Launcher 浅色预览（1100px）](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/output/playwright/launcher-light.png) · [AudioSwitch 深色预览（320px）](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/output/playwright/audio-dark-narrow.png)

## 组件速查

| 组件 | 用法 |
| --- | --- |
| `Panel`、`SettingRow` | `title` 命名分组或设置项，行末放操作控件。 |
| `Button`、`Switch` | 按钮可选 `primary`、`outline`、`ghost`。等待异步结果时传 `pending` 防止重复操作。开关用 `label` 命名。 |
| `TextField`、`SelectField` | 均接受原生输入或选择控件的属性。文本框的 `description` 与 `error` 会关联到输入项。 |
| `SegmentedControl` | 传入 `options`、`value`、`onChange`，用方向键切换。 |
| `Badge`、`Notice`、`Skeleton` | 标记短状态、通报操作结果、占位等待加载。提示可通过 `actions` 放置操作。 |
| `Dialog`、`Tooltip` | `Dialog` 的 `trigger` 是按钮内容，`variant="sheet"` 打开抽屉。需要在保存后关闭时传 `open` 和 `onOpenChange`。工具提示包住可聚焦控件。 |
| `ScrollArea` | 用 `label` 命名可聚焦的滚动区域，将长列表作为子元素传入。 |

## 构建与测试

```sh
npm run typecheck
npm test
npm run build
```

`dist/` 包含 ESM、TypeScript 声明和样式表，`preview-dist/` 是可用静态服务器打开的预览。

## 来源

- **ChatGPT Launcher** 参考 GitHub `master` 的 `e7525297`。设置行、字段、开关和对话框来自设置页，提示、滚动区和骨架参考原项目的独立组件。 [控件](https://github.com/EthenGod/ChatGPT-Proxy-Launcher/blob/e7525297f0231b904570ead85738ad78bf022e53/frontend/src/components/controls.tsx) · [设置页样式](https://github.com/EthenGod/ChatGPT-Proxy-Launcher/blob/e7525297f0231b904570ead85738ad78bf022e53/frontend/src/styles/setup.css) · [加载骨架](https://github.com/EthenGod/ChatGPT-Proxy-Launcher/blob/e7525297f0231b904570ead85738ad78bf022e53/frontend/src/features/setup/SetupSkeleton.tsx)
- **AudioSwitch** 参考 GitHub `master` 的 `effe6228`。采用经典外观中的 Slate/Indigo 色阶、设置行间距、状态提示及侧页布局。 [主题](https://github.com/EthenGod/AudioSwitch/blob/effe62282c219a64432daeeecff3e2bb578ea170/frontend/src/appearance/themes.css) · [组件样式](https://github.com/EthenGod/AudioSwitch/blob/effe62282c219a64432daeeecff3e2bb578ea170/frontend/src/styles.css) · [基础控件](https://github.com/EthenGod/AudioSwitch/tree/effe62282c219a64432daeeecff3e2bb578ea170/frontend/src/components/ui)

公共接口在 React 上重新组织。选择框和滚动区使用浏览器原生控件，按钮、开关、提示和模态浮层由 Base UI 提供交互行为。项目采用 GPL-3.0-only。[项目许可](LICENSE) · [第三方来源与许可](THIRD-PARTY.md)
