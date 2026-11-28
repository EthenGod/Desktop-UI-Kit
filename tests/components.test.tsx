import { useState } from 'react'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Button, Dialog, ScrollArea, SegmentedControl, SelectField, Skeleton, Switch, TextField, Tooltip } from '../src'

afterEach(cleanup)

it('内容缩短且原生滚动位置先归零时，淡出仍保留最后的滑块位置', async () => {
  render(<ScrollArea label="清单"><span>内容</span></ScrollArea>)
  const viewport = screen.getByRole('region', { name: '清单' })
  const rail = viewport.parentElement!.querySelector<HTMLElement>('.dk-scrollbar[data-orientation="vertical"]')!
  const thumb = rail.firstElementChild as HTMLElement
  let contentHeight = 200
  Object.defineProperties(viewport, {
    clientHeight: { get: () => 100 },
    scrollHeight: { get: () => contentHeight },
  })
  rail.setAttribute('data-has-overflow-y', '')
  rail.style.setProperty('--scroll-area-thumb-height', '42px')
  thumb.style.transform = 'translateY(18px)'
  await waitFor(() => expect(rail.style.getPropertyValue('--dk-last-offset')).toBe('translateY(18px)'))

  // 原生视口先缩短，Base UI 稍后才提交新的溢出状态。
  contentHeight = 80
  thumb.style.transform = 'translateY(0px)'
  await Promise.resolve()
  rail.removeAttribute('data-has-overflow-y')
  rail.style.setProperty('--scroll-area-thumb-height', '16px')
  await Promise.resolve()
  expect(rail.isConnected).toBe(true)
  expect(rail.style.getPropertyValue('--dk-last-size')).toBe('42px')
  expect(rail.style.getPropertyValue('--dk-last-offset')).toBe('translateY(18px)')
})

it('按钮接受键盘激活，等待时保留焦点并阻止重复操作', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  function SaveButtons() {
    const [saving, setSaving] = useState(false)
    function save() {
      setSaving(true)
      onSave()
    }
    return <>
      <Button disabled onClick={onSave}>暂不可用</Button>
      <Button pending={saving} onClick={save}>保存</Button>
      <Button>返回</Button>
    </>
  }
  render(<SaveButtons />)
  const save = screen.getByRole('button', { name: '保存' })

  await user.click(screen.getByRole('button', { name: '暂不可用' }))
  await user.tab()
  expect(document.activeElement).toBe(save)
  await user.keyboard('{Enter}')
  expect(onSave).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button', { name: '保存', busy: true })).toBe(save)
  expect(document.activeElement).toBe(save)
  await user.keyboard(' ')
  await user.click(save)
  expect(onSave).toHaveBeenCalledTimes(1)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '返回' }))
})

it('开关支持空格和点击，表单收到选中的值', async () => {
  const user = userEvent.setup()
  render(<form aria-label="偏好设置"><Switch label="显示说明" name="showNotes" value="yes" /></form>)
  const form = screen.getByRole<HTMLFormElement>('form', { name: '偏好设置' })
  const control = screen.getByRole('switch', { name: '显示说明', checked: false })

  await user.tab()
  expect(document.activeElement).toBe(control)
  await user.keyboard(' ')
  expect(screen.getByRole('switch', { name: '显示说明', checked: true })).toBe(control)
  expect(new FormData(form).get('showNotes')).toBe('yes')
  await user.click(control)
  expect(screen.getByRole('switch', { name: '显示说明', checked: false })).toBe(control)
  expect(new FormData(form).has('showNotes')).toBe(false)
})

it('禁用和等待中的开关不触发值更新，解除等待后可继续使用', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const { rerender } = render(<Switch label="显示说明" disabled onCheckedChange={onChange} />)
  await user.click(screen.getByRole('switch', { name: '显示说明' }))
  rerender(<Switch label="显示说明" pending onCheckedChange={onChange} />)
  await user.click(screen.getByRole('switch', { name: '显示说明', busy: true, checked: false }))
  expect(onChange).not.toHaveBeenCalled()
  rerender(<Switch label="显示说明" onCheckedChange={onChange} />)
  await user.click(screen.getByRole('switch', { name: '显示说明' }))
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('switch', { name: '显示说明', checked: true })).toBeTruthy()
})

it('输入框保留外部说明和标签，修正输入后移除错误状态', async () => {
  const user = userEvent.setup()
  function NameField() {
    const [value, setValue] = useState('')
    return <>
      <p id="public-hint">名称会显示在分组列表中。</p>
      <TextField label="显示名称" description="最多两个字。" aria-describedby="public-hint"
        value={value} onChange={event => setValue(event.target.value)}
        error={value.length > 2 ? '名称过长。' : undefined} />
    </>
  }
  render(<NameField />)
  const description = '名称会显示在分组列表中。 最多两个字。'
  const field = screen.getByRole('textbox', { name: '显示名称', description })
  await user.click(screen.getByText('显示名称'))
  expect(document.activeElement).toBe(field)
  await user.keyboard('示例一')
  expect(screen.getByRole('textbox', { name: '显示名称', description: description + ' 名称过长。' })).toBe(field)
  expect(field.getAttribute('aria-invalid')).toBe('true')
  await user.keyboard('{Backspace}')
  expect(screen.getByRole('textbox', { name: '显示名称', description })).toBe(field)
  expect(field.hasAttribute('aria-invalid')).toBe(false)
  expect(screen.queryByText('名称过长。')).toBeNull()
})

it('原生选择框按标签可访问，并通知使用方选择结果', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  render(<SelectField label="默认分组" defaultValue="system" onChange={event => onSelect(event.target.value)}>
    <option value="system">概览</option>
    <option value="forms">表单</option>
  </SelectField>)
  await user.selectOptions(screen.getByRole('combobox', { name: '默认分组' }), 'forms')
  expect(onSelect).toHaveBeenCalledWith('forms')
  expect(screen.getByRole('option', { name: '表单', selected: true })).toBeTruthy()
})

it('单选菜单保留表单提交和重置，多选框仍使用原生列表', async () => {
  const user = userEvent.setup()
  render(<form aria-label="分组">
    <SelectField label="默认" name="default" defaultValue="a">
      <optgroup label="可用"><option value="a">一</option><option value="b">二</option></optgroup>
    </SelectField>
    <SelectField label="收藏" name="favorites" multiple defaultValue={['a']}>
      <option value="a">一</option><option value="b">二</option>
    </SelectField>
    <button type="reset">重置</button>
  </form>)
  const form = screen.getByRole<HTMLFormElement>('form', { name: '分组' })
  const single = screen.getByRole('combobox', { name: '默认' })
  const multiple = screen.getByRole('listbox', { name: '收藏' })
  expect(single.hasAttribute('data-dk-picker')).toBe(true)
  expect(multiple.hasAttribute('data-dk-picker')).toBe(false)
  await user.selectOptions(single, 'b')
  await user.selectOptions(multiple, 'b')
  expect(new FormData(form).get('default')).toBe('b')
  expect(new FormData(form).getAll('favorites')).toEqual(['a', 'b'])
  await user.click(screen.getByRole('button', { name: '重置' }))
  expect(new FormData(form).get('default')).toBe('a')
  expect(new FormData(form).getAll('favorites')).toEqual(['a'])
})

it('分段选择用方向键跳过禁用项，两个同页分组保持独立', async () => {
  const user = userEvent.setup()
  const options = [
    { value: 'light', label: '浅色' },
    { value: 'auto', label: '跟随系统', disabled: true },
    { value: 'dark', label: '深色' },
  ]
  function Mode({ label }: { label: string }) {
    const [value, setValue] = useState('light')
    return <SegmentedControl label={label} options={options} value={value} onChange={setValue} />
  }
  render(<><Mode label="主窗口" /><Mode label="预览" /></>)
  const first = within(screen.getByRole('group', { name: '主窗口' }))
  const second = within(screen.getByRole('group', { name: '预览' }))

  await user.tab()
  expect(document.activeElement).toBe(first.getByRole('radio', { name: '浅色', checked: true }))
  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(first.getByRole('radio', { name: '深色', checked: true }))
  expect(first.getAllByRole('radio', { checked: true })).toHaveLength(1)
  await user.tab()
  expect(document.activeElement).toBe(second.getByRole('radio', { name: '浅色', checked: true }))
})

it.each(['dialog', 'sheet'] as const)('%s 支持键盘打开、Esc 和关闭按钮，焦点回到触发器', async variant => {
  const user = userEvent.setup()
  render(<Dialog variant={variant} trigger="编辑设置" title="编辑偏好" description="修改分组显示名称。">
    <TextField label="分组名称" />
  </Dialog>)
  const trigger = screen.getByRole('button', { name: '编辑设置' })
  await user.tab()
  expect(document.activeElement).toBe(trigger)
  await user.keyboard('{Enter}')
  const popup = await screen.findByRole('dialog', { name: '编辑偏好', description: '修改分组显示名称。' })
  await waitFor(() => expect(popup.contains(document.activeElement)).toBe(true))
  const field = within(popup).getByRole('textbox', { name: '分组名称' })
  const close = within(popup).getByRole('button', { name: '关闭' })
  await user.click(field)
  await user.tab()
  expect(document.activeElement).toBe(close)
  await user.tab()
  await waitFor(() => expect(document.activeElement).toBe(field))
  await user.tab({ shift: true })
  await waitFor(() => expect(document.activeElement).toBe(close))
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await waitFor(() => expect(document.activeElement).toBe(trigger))

  await user.click(trigger)
  const reopened = await screen.findByRole('dialog', { name: '编辑偏好' })
  await user.click(within(reopened).getByRole('button', { name: '关闭' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await waitFor(() => expect(document.activeElement).toBe(trigger))
})

it('键盘聚焦可查看工具提示，Esc 收起提示且保留触发器焦点', async () => {
  const user = userEvent.setup()
  const label = '选择列表中的默认分组。'
  const hint = '保存后使用此分组。'
  render(<>
    <p id="group-hint">{hint}</p>
    <Tooltip label={label}><Button aria-describedby="group-hint">默认分组说明</Button></Tooltip>
  </>)
  const trigger = screen.getByRole('button', { name: '默认分组说明', description: text => text.includes(hint) })
  await user.tab()
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip.textContent).toBe(label)
  expect(screen.getByRole('button', {
    name: '默认分组说明',
    description: text => text.includes(hint) && text.includes(label),
  })).toBe(trigger)
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  expect(document.activeElement).toBe(trigger)
  expect(screen.getByRole('button', { name: '默认分组说明', description: text => text.includes(hint) })).toBe(trigger)
})

it('骨架切换时保留内容状态，并立即隐藏非活动层的交互和读屏语义', () => {
  const view = (loading: boolean) => <Skeleton loading={loading} label="正在读取">
    <input aria-label="草稿" defaultValue="原文" />
  </Skeleton>
  const { rerender } = render(view(false))
  const field = screen.getByRole<HTMLInputElement>('textbox', { name: '草稿' })
  field.value = '编辑中'
  rerender(view(true))
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(field.parentElement!.hasAttribute('inert')).toBe(true)
  expect(screen.getByRole('status').textContent).toBe('正在读取')
  rerender(view(false))
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.getByRole('textbox')).toBe(field)
  expect(field.value).toBe('编辑中')
  expect(field.parentElement!.hasAttribute('inert')).toBe(false)
})
