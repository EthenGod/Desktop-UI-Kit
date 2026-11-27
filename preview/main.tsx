import { useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Badge, Button, Dialog, Notice, Panel, ScrollArea, SegmentedControl, SelectField,
  SettingRow, Skeleton, Switch, TextField, Theme, Tooltip,
  type ColorMode, type DesktopTheme,
} from '../src'
import '../src/styles.css'
import './preview.css'

const themes = [
  { value: 'launcher', label: 'Launcher' },
  { value: 'audio', label: 'AudioSwitch' },
] as const
const modes = [
  { value: 'system', label: '随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
] as const
const devices = [
  { id: 'speakers', name: '内置扬声器', connection: '内置声卡', online: true },
  { id: 'headphones', name: '监听耳机', connection: 'USB', online: true },
  { id: 'display', name: '显示器扬声器', connection: 'HDMI', online: true },
  { id: 'dock', name: '扩展坞音频', connection: 'USB-C', online: true },
  { id: 'wireless', name: '无线耳机', connection: '蓝牙', online: false },
]
const colors = [
  { label: '背景', token: '--dk-bg' },
  { label: '面板', token: '--dk-surface' },
  { label: '选中背景', token: '--dk-accent-bg' },
  { label: '主按钮', token: '--dk-solid' },
]
const initialSettings = { startOnLogin: true, interval: '30', output: 'system' }
type Settings = typeof initialSettings

function SettingsForm({ saved, onSave }: { saved: Settings; onSave: (settings: Settings) => void }) {
  const [draft, setDraft] = useState(saved)
  const [message, setMessage] = useState('')
  const dirty = draft.startOnLogin !== saved.startOnLogin
    || draft.interval !== saved.interval || draft.output !== saved.output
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
        <SettingRow title="登录时启动">
          <Switch label="登录时启动" checked={draft.startOnLogin}
            onCheckedChange={checked => edit({ startOnLogin: checked })} />
        </SettingRow>
        <SettingRow title="蓝牙自动切换" description="需要先连接蓝牙设备。">
          <Switch label="蓝牙自动切换" disabled />
        </SettingRow>
        <div className="catalog-fields">
          <TextField label="检查间隔（秒）" value={draft.interval} inputMode="numeric"
            autoComplete="off" onChange={event => edit({ interval: event.target.value })}
            error={invalid ? '请输入 1 至 60 之间的整数。' : undefined} />
          <SelectField label="输出设备" value={draft.output}
            onChange={event => edit({ output: event.target.value })}>
            <option value="system">系统默认</option>
            {devices.map(device => (
              <option key={device.id} value={device.id} disabled={!device.online}>{device.name}</option>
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

function DeviceList({ output }: { output: string }) {
  const [loading, setLoading] = useState(false)
  const active = output === 'system' ? 'speakers' : output

  return (
    <Panel title="列表与加载">
      <div className="catalog-list-header">
        <span>示例输出设备</span>
        <Tooltip label="切换设备列表与加载骨架">
          <Button size="small" aria-pressed={loading} onClick={() => setLoading(value => !value)}>
            {loading ? '显示设备' : '预览加载'}
          </Button>
        </Tooltip>
      </div>
      <div className="catalog-devices">
        {loading ? <Skeleton label="正在加载设备" rows={4} /> : (
          <ScrollArea label="示例设备列表">
            <ul className="catalog-device-list">
              {devices.map(device => (
                <li key={device.id}>
                  <div><span>{device.name}</span><small>{device.connection}</small></div>
                  {device.id === active
                    ? <Badge tone="success">使用中</Badge>
                    : <span className="catalog-device-status">{device.online ? '可用' : '未连接'}</span>}
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </div>
    </Panel>
  )
}

function Preview() {
  const [theme, setTheme] = useState<DesktopTheme>('launcher')
  const [mode, setMode] = useState<ColorMode>('system')
  const [saved, setSaved] = useState(initialSettings)
  const isLauncher = theme === 'launcher'
  const outputName = devices.find(device => device.id === saved.output)?.name ?? '系统默认'

  return (
    <Theme theme={theme} mode={mode}>
      <main className="catalog-page">
        <div className="catalog">
          <header className="catalog-header">
            <div>
              <h1>Desktop UI Kit</h1>
              <p>ChatGPT Launcher 与 AudioSwitch 的组件预览。更改仅在本页生效。</p>
            </div>
            <div className="catalog-controls">
              <SegmentedControl label="组件外观" value={theme} options={themes}
                onChange={setTheme} />
              <SegmentedControl label="显示模式" value={mode} options={modes}
                onChange={setMode} />
            </div>
          </header>

          <div className="catalog-grid">
            <SettingsForm saved={saved} onSave={setSaved} />
            <DeviceList output={saved.output} />

            <Panel title="弹窗与抽屉">
              <SettingRow title="设置摘要" description="查看上次保存的值。">
                <Dialog trigger="打开弹窗" title="已保存的设置">
                  <dl className="catalog-details">
                    <div><dt>登录时启动</dt><dd>{saved.startOnLogin ? '开启' : '关闭'}</dd></div>
                    <div><dt>检查间隔</dt><dd>{saved.interval} 秒</dd></div>
                    <div><dt>输出设备</dt><dd>{outputName}</dd></div>
                  </dl>
                </Dialog>
              </SettingRow>
              <SettingRow title="主题规格" description="查看当前外观的字体、尺寸和动效。">
                <Dialog trigger="打开抽屉" variant="sheet" title="主题规格"
                  description={isLauncher ? 'ChatGPT Launcher' : 'AudioSwitch'}>
                  <dl className="catalog-details">
                    <div><dt>正文字体</dt><dd>Segoe UI / Microsoft YaHei UI</dd></div>
                    <div><dt>标题 / 正文 / 辅文</dt><dd>{isLauncher ? '24' : '20'} / 14 / 12 px</dd></div>
                    <div><dt>设置行最小高度</dt><dd>{isLauncher ? '40' : '68'} px</dd></div>
                    <div><dt>控件 / 面板圆角</dt><dd>8 / 12 px</dd></div>
                    <div><dt>反馈 / 进入 / 退出</dt><dd>150 / 250 / 200 ms</dd></div>
                  </dl>
                </Dialog>
              </SettingRow>
            </Panel>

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
      </main>
    </Theme>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
