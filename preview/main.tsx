import { useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Badge, Button, Dialog, Notice, Panel, ScrollArea, SegmentedControl, SelectField,
  SettingRow, Skeleton, Switch, TextField, Theme, Tooltip,
  type ColorMode,
} from '../src'
import '../src/styles.css'
import './preview.css'
import { TypeSample } from './type-sample'

const themes = [
  { value: 'gray-blue', label: '默认（新）', titleSize: 24, rowHeight: 40, radii: '8 / 12' },
  { value: 'slate-indigo', label: '默认', titleSize: 24, rowHeight: 68, radii: '8 / 12' },
  { value: 'graphite-sky', label: '玻璃', titleSize: 26, rowHeight: 52, radii: '12 / 16' },
] as const
const modes = [
  { value: 'system', label: '随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
] as const
const groups = [
  { id: 'forms', name: '表单', detail: '输入框与选择框', available: true },
  { id: 'actions', name: '操作', detail: '按钮与开关', available: true },
  { id: 'feedback', name: '反馈', detail: '标记与通知', available: true },
  { id: 'overlays', name: '浮层', detail: '弹窗与抽屉', available: true },
  { id: 'custom', name: '自定义', detail: '尚未添加组件', available: false },
]
const colors = [
  { label: '背景', token: '--dk-bg' },
  { label: '面板', token: '--dk-surface' },
  { label: '选中背景', token: '--dk-accent-bg' },
  { label: '主按钮', token: '--dk-solid' },
]
const initialSettings = { showDetails: true, interval: '30', group: 'forms' }
type Settings = typeof initialSettings

function SettingsForm({ saved, onSave }: { saved: Settings; onSave: (settings: Settings) => void }) {
  const [draft, setDraft] = useState(saved)
  const [message, setMessage] = useState('')
  const dirty = draft.showDetails !== saved.showDetails
    || draft.interval !== saved.interval || draft.group !== saved.group
  const invalid = !/^[1-9]\d*$/.test(draft.interval) || Number(draft.interval) > 60

  function edit(changes: Partial<Settings>) {
    setDraft(current => ({ ...current, ...changes }))
    setMessage('')
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (invalid || !dirty) return
    onSave(draft)
    setMessage('示例设置已保存。')
  }

  function cancel() {
    setDraft(saved)
    setMessage('已恢复上次保存的值。')
  }

  return (
    <Panel title="设置表单">
      <form onSubmit={save}>
        <div className="catalog-setting-rows">
          <SettingRow title="显示分组说明">
            <Switch label="显示分组说明" checked={draft.showDetails}
              onCheckedChange={checked => edit({ showDetails: checked })} />
          </SettingRow>
          <SettingRow title="共享设置" description="当前示例仅保存在本页。">
            <Switch label="共享设置" disabled />
          </SettingRow>
        </div>
        <div className="catalog-fields">
          <TextField label="刷新间隔（秒）" value={draft.interval} inputMode="numeric"
            autoComplete="off" onChange={event => edit({ interval: event.target.value })}
            error={invalid ? '请输入 1 至 60 之间的整数。' : undefined} />
          <SelectField label="默认分组" value={draft.group}
            onChange={event => edit({ group: event.target.value })}>
            {groups.map(group => (
              <option key={group.id} value={group.id} disabled={!group.available}>{group.name}</option>
            ))}
          </SelectField>
        </div>
        <div className="catalog-form-footer">
          <Badge tone={dirty ? 'warning' : 'neutral'}>{dirty ? '待保存' : '已保存'}</Badge>
          <div className="catalog-buttons">
            <Button variant="ghost" disabled={!dirty} onClick={cancel}>取消更改</Button>
            <Button type="submit" variant="primary" disabled={!dirty || invalid}>保存设置</Button>
          </div>
        </div>
        {message && (
          <div className="catalog-message">
            <Notice tone="success" actions={<Button size="small" onClick={() => setMessage('')}>收起</Button>}>
              {message}
            </Notice>
          </div>
        )}
      </form>
    </Panel>
  )
}

function GroupList({ selected, showDetails }: { selected: string; showDetails: boolean }) {
  const [loading, setLoading] = useState(false)

  return (
    <Panel title="列表与加载" action={
      <Tooltip label="切换分组列表与加载骨架">
        <Button size="small" aria-pressed={loading} onClick={() => setLoading(value => !value)}>
          {loading ? '显示列表' : '预览加载'}
        </Button>
      </Tooltip>
    }>
      <div className="catalog-list-body">
        <ScrollArea label={loading ? '加载预览' : '组件分组列表'}>
          <Skeleton label="正在加载分组" rows={4} loading={loading}>
            <ul className="catalog-entry-list">
              {groups.map(group => (
                <li key={group.id}>
                  <div><span>{group.name}</span>{showDetails && <small>{group.detail}</small>}</div>
                  {group.id === selected
                    ? <Badge tone="success">默认</Badge>
                    : <span className="catalog-entry-status">{group.available ? '可选' : '暂不可用'}</span>}
                </li>
              ))}
            </ul>
          </Skeleton>
        </ScrollArea>
      </div>
    </Panel>
  )
}

function Preview() {
  const [theme, setTheme] = useState<typeof themes[number]['value']>('graphite-sky')
  const [mode, setMode] = useState<ColorMode>('system')
  const [saved, setSaved] = useState(initialSettings)
  const appearance = themes.find(item => item.value === theme)!
  const groupName = groups.find(group => group.id === saved.group)?.name

  return (
    <Theme theme={theme} mode={mode}>
      <ScrollArea label="组件预览" className="catalog-window" persistent>
        <main className="catalog-page">
          <div className="catalog">
            <header className={theme === 'graphite-sky' ? 'catalog-header dk-glass-surface' : 'catalog-header'}>
              <div>
                <h1>Desktop UI Kit</h1>
                <p>预览排版、表单与浮层。更改仅在本页生效。</p>
              </div>
              <div className="catalog-controls">
                <SegmentedControl label="组件" value={theme} options={themes}
                  onChange={setTheme} />
                <SegmentedControl label="显示模式" value={mode} options={modes}
                  onChange={setMode} />
              </div>
            </header>

            <TypeSample />
            <div className="catalog-grid">
              <div className="catalog-column">
                <SettingsForm saved={saved} onSave={setSaved} />

                <Panel title="弹窗与抽屉">
                  <SettingRow title="设置摘要" description="查看上次保存的值。">
                    <Dialog trigger="打开弹窗" title="已保存的设置">
                      <dl className="catalog-details">
                        <div><dt>显示分组说明</dt><dd>{saved.showDetails ? '开启' : '关闭'}</dd></div>
                        <div><dt>刷新间隔</dt><dd>{saved.interval} 秒</dd></div>
                        <div><dt>默认分组</dt><dd>{groupName}</dd></div>
                      </dl>
                    </Dialog>
                  </SettingRow>
                  <SettingRow title="主题规格" description="查看当前外观的字体、尺寸和动效。">
                    <Dialog trigger="打开抽屉" variant="sheet" title="主题规格"
                      description={appearance.label}>
                      <dl className="catalog-details">
                        <div><dt>正文字体</dt><dd>{theme === 'graphite-sky'
                          ? 'Segoe UI Variable Text / Segoe UI / PingFang SC / Microsoft YaHei'
                          : 'Segoe UI / Microsoft YaHei UI'}</dd></div>
                        <div><dt>标题 / 正文 / 辅文</dt><dd>{appearance.titleSize} / 14 / 12 px</dd></div>
                        <div><dt>设置行最小高度</dt><dd>{appearance.rowHeight} px</dd></div>
                        <div><dt>控件 / 面板圆角</dt><dd>{appearance.radii} px</dd></div>
                        <div><dt>反馈 / 进入 / 退出</dt><dd>150 / 250 / 200 ms</dd></div>
                      </dl>
                    </Dialog>
                  </SettingRow>
                </Panel>
              </div>
              <div className="catalog-column">
                <GroupList selected={saved.group} showDetails={saved.showDetails} />
                <Panel title="主题色">
                  <dl className="catalog-colors">
                    {colors.map(color => (
                      <div key={color.token}>
                        <dt>
                          <span aria-hidden="true" style={{ backgroundColor: 'var(' + color.token + ')' }} />
                          {color.label}
                        </dt>
                        <dd><code>{color.token}</code></dd>
                      </div>
                    ))}
                  </dl>
                </Panel>
              </div>
            </div>
          </div>
        </main>
      </ScrollArea>
    </Theme>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
