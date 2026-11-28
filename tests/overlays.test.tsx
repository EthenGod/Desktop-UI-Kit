import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { Button, Dialog, TextField, Tooltip } from '../src'

afterEach(cleanup)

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
