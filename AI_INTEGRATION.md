# 用 AI 把 Desktop UI Kit 接入 React 项目

先选一个已有的设置页试点。让 AI 用共享组件替换这一页的控件，继续使用项目原有的数据、校验和保存逻辑。试点通过后，再迁移下一页。

## 让 AI 读到两个仓库

把组件库和目标项目都放进 AI 可读取的工作区，并告诉它两个仓库的根目录和试点页面路径。Desktop UI Kit 是私库，使用有读取权限的 Git 账号签出组件库。

```sh
git clone https://github.com/EthenGod/Desktop-UI-Kit.git
```

- 先读两个仓库各自的 `AGENTS.md`（如有）。在组件库里读 [README](README.md)、[组件手册](COMPONENTS.md)和[项目地图](PROJECT_MAP.md)。需要核实属性时，查[公共导出](src/index.ts)和[组件导出清单](src/components.tsx)。
- 在目标项目里读依赖清单、锁文件和试点页。找出样式入口、表单状态、提交回调和现有测试。
- 构建本库需要 Node.js 24.15 及以上的 24.x，或 26 及以上版本。目标项目需要 React 19、React DOM 19，以及支持 ESM 和 CSS 导入的构建工具。

## 打包并安装

在组件库根目录安装依赖并打包。

```sh
npm ci
npm pack
```

在目标项目根目录安装生成的 tar 包。下例按两个仓库同级、库目录名为 `Desktop-UI-Kit`、当前版本为 `0.1.0` 编写。路径或版本不同时，使用 `npm pack` 输出的实际文件名。

```sh
npm install "../Desktop-UI-Kit/ethengod-desktop-ui-kit-0.1.0.tgz"
```

## 接入一页

在目标应用入口（如 `main.tsx`）导入一次样式。

```ts
import '@ethengod/desktop-ui-kit/styles.css'
```

在试点页面从包名导入组件。下面的设置行接收页面已有的开关值和更新函数。

```tsx
import { Panel, SettingRow, Switch, Theme } from '@ethengod/desktop-ui-kit'

type Props = {
  showDetails: boolean
  onShowDetailsChange: (checked: boolean) => void
}

export function DisplaySettings({ showDetails, onShowDetailsChange }: Props) {
  return (
    <Theme theme="gray-blue" mode="system">
      <Panel title="显示设置">
        <SettingRow title="显示说明">
          <Switch label="显示说明" checked={showDetails}
            onCheckedChange={onShowDetailsChange} />
        </SettingRow>
      </Panel>
    </Theme>
  )
}
```

`Theme` 包住试点区域即可。「默认（新）」用 `gray-blue`，「默认」用 `slate-indigo`，「玻璃」用 `graphite-sky`。`mode="system"` 跟随系统，固定明暗可设为 `light` 或 `dark`。

| 页面已有内容 | 接入时如何保留行为 |
| --- | --- |
| 文本和下拉选项 | 用 `TextField`、`SelectField` 接原有的 `value`、`name` 和 `onChange`。从 `event.target.value` 读值，校验消息通过 `TextField` 的 `error` 属性传入。 |
| 保存和反馈 | 保存按钮保留 `type="submit"`，沿用原表单的提交回调。把原有的可保存条件接到 `disabled`，保存中接到 `pending`。结果消息可用 `Notice`。 |
| 列表和抽屉 | 用 `Skeleton loading={loading}` 包住列表，以 `ScrollArea` 承载滚动。需要抽屉时给 `Dialog` 传 `variant="sheet"`。动效由组件提供。 |

## 可直接交给 AI 的提示词

```text
组件库在【组件库路径】，目标项目在【目标项目路径】。请先在【页面路径】接入 Desktop UI Kit，使用【gray-blue、slate-indigo 或 graphite-sky】，明暗跟随系统。
先读两个仓库的项目说明，核对库的公共导出、目标项目的 React 版本、样式入口和这页现有的状态及测试。
按库的 README 用 npm pack 打包，在目标项目安装 tar 包。从包名导入组件，在入口导入一次 styles.css，用 Theme 包住试点区域。
复用匹配的组件和内置动效。保留现有文案、字段名、数据流、校验、保存和失败处理，沿用页面原有的事件回调。
运行目标项目的类型检查、测试和构建。从页面实际入口操作表单，检查明暗、窄窗、键盘焦点和减少动态效果。列出改动文件、安装的包、验证结果和未测项。
```

## 验收与 CI

从目标应用的实际页面完成一次修改、校验失败、成功保存和重置，核对提交字段与原页面一致。用 Tab、方向键和 Esc 操作相关控件。切换明暗模式、缩到 320 px，再启用系统的「减少动态效果」检查焦点、布局和动效。

CI 应安装试点验过的同一份 tar 包。在可存放该私库产物的目标仓库中，将它放入 `vendor/`。在目标项目运行 `npm install "./vendor/ethengod-desktop-ui-kit-0.1.0.tgz"`，一起提交 tar 包、`package.json` 和 `package-lock.json`。CI 从干净检出运行 `npm ci` 和项目构建。若使用私有制品库，则按固定的制品标识取回同一文件，放入同一路径后再执行 `npm ci`。

在组件库根目录用 `git rev-parse HEAD` 记录来源提交，并记下包文件名。升级时为新包使用新文件名，重新安装、更新锁文件并复验试点页。
