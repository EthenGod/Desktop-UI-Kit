# 组件手册

从 `@ethengod/desktop-ui-kit` 导入组件，在应用入口导入一次 `@ethengod/desktop-ui-kit/styles.css`。下面的片段写在 React 组件内，受控值和事件处理函数由调用方提供。安装步骤见 [README](README.md#接入-react-项目)。

在仓库根目录运行 `npm test -- tests/fields.test.tsx` 可以单独验证表单控件。其他组件的测试文件列在各自小节末尾。需要观察颜色、布局或动效时，运行 `npm run build:preview`，直接打开 `preview-dist/Desktop-UI-Kit-Preview.html`。页面里的示例组合见 [preview/main.tsx](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/preview/main.tsx)。

## 主题

### Theme

`<Theme theme="slate-indigo" mode="system">{children}</Theme>` 为一块界面设置配色。`gray-blue`、`slate-indigo`、`graphite-sky` 分别对应「默认（新）」「默认」「玻璃」。省略 `theme` 时使用「默认（新）」。`mode` 默认跟随系统，也可固定为 `light` 或 `dark`。

并排或嵌套放置的主题可以独立切换。弹窗、抽屉和提示跟随最近的主题容器。共用的颜色、圆角、字号和动效时长定义在主题变量中。系统开启「减少动态效果」后，组件直接切换状态。

在预览中切换「组件」和「显示模式」，再打开「主题规格」对照浮层配色。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/theme.tsx) / [主题变量](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/theme.css) / [无障碍样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/styles.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/theme.test.tsx)

### GlassSurface

`<Theme theme="graphite-sky"><GlassSurface className="sample">{children}</GlassSurface></Theme>` 把内容放在玻璃表面上。可用 `className` 或 `style` 设置内距和尺寸。放在有纹理或色块的背景上时，透过边缘可以看到背景线条弯折，表面上的文字保持清晰。另两套组件显示各自的普通面板。

指针下有一层柔光，进入玻璃表面后会叠加局部高光。按住时高光在 160 ms 内展开，松开后用 260 ms 扩散淡出。表面按下及拖动时会轻微形变，松手回弹。玻璃页签和分段选择的选中层随选项滑动，拖动数值滑杆时滑块随方向轻微倾斜、拉伸，松手复位。键盘沿用各控件的焦点和按键。减少动态效果时保留静态材质，增加对比度或减少透明度时使用实色表面。

在「排版试用」切换「组件」查看样张。表面与选中层在 `src/components/glass-surface.tsx`，折射和指针处理在 `src/components/glass-runtime.js`，样式在 `glass-surface.css`。运行 `npm test -- tests/glass-surface.test.tsx` 检查主题隔离、键盘与表单。实际光照和系统偏好按 HANDOFF.md 在离线预览中验收。

## 布局

### Panel

`<Panel title="分组" action={<Button onClick={refresh}>刷新</Button>}>{children}</Panel>` 将内容分区。`title` 是可访问名称，`action` 是可选的标题行操作。面板没有开合状态。切换主题时，背景和边框随主题色过渡。

在「列表与加载」看标题和右侧按钮对齐，缩窄窗口看标题行换行。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/layout.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/layout.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/layout.test.tsx)

### SettingRow

`<SettingRow title="显示说明" description="在列表中显示分组说明。"><Switch label="显示说明" /></SettingRow>` 将文字和操作排在同一行。`description` 可省略，子控件自行提供可访问名称和交互状态。

「默认（新）」的行高至少为 40 px，「默认」为 68 px，「玻璃」为 52 px。窄窗允许操作区换行。行内动效由按钮或开关负责。在「设置表单」切换主题，检查说明文字与控件的对齐。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/layout.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/layout.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/layout.test.tsx)

### Tabs

用页签在同一块区域切换内容。每项提供唯一的 `value`、显示文字 `label` 和面板 `content`。

```tsx
<Tabs label="排版属性" defaultValue="size" items={[
  { value: 'size', label: '字号', content: sizeEditor },
  { value: 'space', label: '间距', content: spacingEditor },
]} />
```

传 `value` 和 `onValueChange` 可由外部控制，`null` 表示没有选中页。方向键移动焦点并打开可用页，禁用项可聚焦并读出状态。选中标记随页签移动，新面板淡入。「玻璃」使用覆盖页签的半透明选中层，其余两套使用下划线。切回上一页时保留其中的输入。

在「排版试用」切换字号和字距。实现和样式在 `src/components/tabs.tsx`、`tabs.css`。运行 `npm test -- tests/tabs.test.tsx` 检查键盘、受控值和状态保留。

### Disclosure

`<Disclosure label="详细参数" defaultOpen>{details}</Disclosure>` 适合收起次要内容。默认折叠，传 `open`、`onOpenChange` 可受控，`disabled` 可锁定当前状态。

按 Enter 或空格开合。箭头旋转，面板按内容高度展开或收起。折叠后保留子项的状态，键盘会越过隐藏内容。切换外观也会保留展开状态和未保存的输入。减少动态效果时直接切换。

「玻璃」使用 `details` 和 `summary`。内容按实际高度展开 250 ms、收起 200 ms，中途反向从当前高度继续。可在「查看排版参数」上快速开合。实现和样式在 `src/components/disclosure.tsx`、`disclosure.css`。运行 `npm test -- tests/disclosure.test.tsx` 检查焦点、禁用和受控开合。

## 操作

### Button

`<Button type="submit" variant="primary" disabled={!dirty} pending={saving}>保存设置</Button>`。默认类型为 `button`，外观可选 `primary`、`outline` 或 `ghost`。尺寸可选 `default`、`small` 或 `icon`。仅含图标的按钮应提供 `aria-label`。

悬停、按下、键盘聚焦、禁用和等待都有对应状态。仅传 `pending` 时保留焦点并阻止再次激活。主按钮禁用后变灰，恢复可用时回到主题色，两向过渡均为 150 ms。

修改「刷新间隔」，观察「保存设置」启用，保存后观察按钮变灰。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/button.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/button.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/button.test.tsx)

### Switch

`<Switch label="显示说明" checked={enabled} onCheckedChange={setEnabled} />`。非受控用法传 `defaultChecked`。需要参与表单提交时传 `name` 和 `value`，只有选中项进入表单数据。

支持点击或按空格切换。`disabled` 和 `pending` 都阻止修改，等待状态另有忙碌语义。轨道变色、滑块平移约 150 ms。在「显示分组说明」试用空格，并对照下方禁用的「共享设置」。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/switch.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/switch.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/switch.test.tsx)

## 表单

### TextField

`<TextField label="刷新间隔" value={interval} onChange={e => setIntervalValue(e.target.value)} error={error} />`。用 `description` 提供说明，用 `error` 提供错误信息。两者都会与输入项关联，已有的 `aria-describedby` 也会保留。

点击或 Tab 聚焦都会加深外圈。出错时外圈使用错误色，边框和阴影约 150 ms 过渡。在「刷新间隔」输入 99，再改回 1 至 60 之间的整数，检查错误提示和保存状态。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/fields.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/fields.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/fields.test.tsx)

### SelectField

`<SelectField label="分组" name="group" value={group} onChange={e => setGroup(e.target.value)}>{options}</SelectField>`。子项使用原生 `option` 或 `optgroup`。非受控单选用 `defaultValue` 设初值，表单重置会恢复初值。受控值由调用方在 `onReset` 中恢复。

支持主题化菜单的浏览器会显示与文本框聚焦相同的外圈。打开和关闭均保持控件尺寸，箭头在 180 ms 内翻转。选中项以底色和文字颜色标识。「玻璃」菜单按展开后的尺寸生成折射滤镜，使用与抽屉相同的透光底色。开合时玻璃随菜单平移、缩放，选项单独淡入淡出。选择框和展开的菜单各自响应拖动，松开后各自回弹。多选、可见行数大于 1 的列表及未支持主题化菜单的浏览器沿用原生选项界面。

在「默认分组」用鼠标选择，用空格展开、方向键浏览、Enter 确认、Esc 取消。快速开合观察箭头中途反向，禁用项应无法选中。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/fields.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/fields.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/fields.test.tsx)

### SegmentedControl

`<SegmentedControl label="显示模式" options={modes} value={mode} onChange={setMode} />`。`options` 中每项包含唯一的字符串 `value`、显示文字 `label`，可选 `disabled`。`onChange` 直接收到选中值。可用 `name` 指定单选组的表单字段名。

两套默认主题的外圆角为 11 px、内圆角为 8 px，选中层滑动 180 ms。「玻璃」使用 16 px 外圆角和 12 px 内圆角，选中层滑动 250 ms。三套主题都保留 2 px 的键盘焦点描边。在「组件」和「显示模式」上分别按方向键，检查每组只保留一个选中项。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/segmented-control.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/segmented-control.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/segmented-control.test.tsx)

### RangeField

`<RangeField label="字号" name="size" value={size} onValueChange={setSize} min={12} max={32} step={1} unit="px" />` 用于调节单个数值。「玻璃」的 `src/components/glass-range.tsx` 使用原生范围输入、填充轨道和 42 × 28 px 滑块。拖动时滑块连续移动，读数按步长取整。默认范围为 0 至 100，步长为 1。自定义范围时使 `min < max`，`step` 为正数。可选单位同时用于可见读数和辅助技术读值。

拖动时填充和滑块跟随指针，按方向键逐步调整，Home 和 End 跳到端点。按下时滑块出现外圈，键盘操作保留焦点描边。表单通过 `name` 提交数值，重置时由调用方恢复受控值。`disabled` 会禁用操作并从提交数据中排除该字段。

在「排版试用」拖动滑块或用方向键改变样张。实现和样式在 `src/components/range-field.tsx`、`range-field.css`。运行 `npm test -- tests/range-field.test.tsx` 检查读数、步长、端点及表单行为。

## 反馈

### Badge

`<Badge tone="warning">待保存</Badge>` 显示短状态文字。`tone` 支持 `neutral`、`success`、`warning`，默认 `neutral`。背景色随状态过渡，标记本身没有点击行为或实时播报。

在表单中修改一个值，检查「已保存」与「待保存」的文字和配色。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/feedback.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/feedback.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/feedback.test.tsx)

### Notice

`<Notice tone="success" actions={<Button onClick={dismiss}>收起</Button>}>已保存。</Notice>`。`info`、`success` 和 `warning` 通过 `status` 播报，`danger` 通过 `alert` 播报。操作放在 `actions`，显示与收起由调用方控制。

出现时约 250 ms 淡入并上移 4 px。保存设置后检查提示，再点击「收起」。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/feedback.tsx) / [样式与关键帧](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/feedback.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/feedback.test.tsx)

### Skeleton

`<Skeleton loading={loading} rows={4} label="正在加载分组">{list}</Skeleton>`。`rows` 默认为 3。单独使用 `<Skeleton />` 会一直显示占位条。传入布尔值 `loading` 后，组件管理占位层和内容层，内容保持挂载。隐藏层暂停交互，并从辅助技术的阅读顺序中移出。

高光从左向右扫过，周期为 2.1 秒，回到起点前完全淡出。数据就绪时两层交叉淡化 200 ms。开启减少动态效果后，占位条静止，切换立即完成。在「列表与加载」往返点击「预览加载」和「显示列表」。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/feedback.tsx) / [样式与关键帧](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/feedback.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/feedback.test.tsx)

## 滚动与浮层

### ScrollArea

`<ScrollArea label="分组列表" persistent>{list}</ScrollArea>` 提供带名称的原生滚动视口。默认最大高度为 10rem，可在容器上设置 `--dk-scroll-max-height`。有溢出时支持滚轮、键盘和拖动滑块。

「玻璃」沿用「默认（新）」的滚动条配色和尺寸。两者的内嵌滚动区在滚动、移动滑块上的指针或键盘聚焦时显现。传入 `persistent` 可在有溢出时持续显示。「默认」的滚动条持续显示。滚动条淡入和淡出时，内容边距同步过渡。溢出消失后，滑块在淡出期间保留上一帧的位置和尺寸。

在「列表与加载」拖动滑块。调整窗口直到页面滚动条刚好消失，马上反向调整，观察滑块和内容回中的连续性。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/scroll-area.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/scroll-area.css) / [测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/scroll-area.test.tsx)

### Dialog

`<Dialog trigger="打开设置" title="设置" variant="sheet">{form}</Dialog>`。默认 `variant="dialog"` 居中显示，`sheet` 从右侧滑入。`trigger` 是触发按钮的内容。`description`、`actions` 和 `closeLabel` 分别设置说明、附加操作和关闭按钮文字。受控用法传 `open`、`onOpenChange`，非受控初始状态可用 `defaultOpen`。

「玻璃」抽屉以四角圆框浮在窗口右侧，四周保留间距。正文和底部操作区共用一层透光背景。普通文案禁选，输入框和可编辑内容支持选择与复制。

弹窗淡入并轻微缩放，抽屉只做平移，进入 250 ms，退出 200 ms。打开时焦点进入浮层，Tab 在其中循环，关闭后回到触发器。在「弹窗与抽屉」分别打开两种外观，进入途中按 Esc，再在矮窗中滚动正文。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/overlays.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/overlays.css) / [交互测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/overlays.test.tsx) / [主题测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/theme.test.tsx)

### Tooltip

`<Tooltip label="切换分组列表与加载骨架"><Button>预览加载</Button></Tooltip>`。传入单个可聚焦的触发控件。自定义控件需把触发属性和 ref 传给实际 DOM 元素。

悬停约 500 ms 或键盘聚焦时显示，Esc 收起。浮层淡入并轻微缩放，时长 150 ms。触发控件已有的说明会保留。在「预览加载」上用 Tab 聚焦，再按 Esc 检查焦点位置。[实现](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/overlays.tsx) / [样式](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/src/components/overlays.css) / [交互测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/overlays.test.tsx) / [主题测试](https://github.com/EthenGod/Desktop-UI-Kit/blob/main/tests/theme.test.tsx)
