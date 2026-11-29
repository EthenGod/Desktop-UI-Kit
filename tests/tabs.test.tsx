import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Tabs } from '../src'

afterEach(cleanup)

const items = [
  { value: 'draft', label: '草稿', content: <input aria-label="标题" /> },
  { value: 'archive', label: '存档', content: '存档内容', disabled: true },
  { value: 'print', label: '打印', content: '纸张尺寸' },
]

it('禁用页可识别且无法激活，键盘切页保留输入和面板关联', async () => {
  const user = userEvent.setup()
  render(<Tabs label="工作区" items={items} defaultValue="draft" />)
  const input = screen.getByRole('textbox', { name: '标题' })
  await user.type(input, '纸灯')
  await user.click(screen.getByRole('tab', { name: '草稿' }))
  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(screen.getByRole('tab', { name: '存档' }))
  await user.keyboard('{Enter}')
  expect(screen.getByRole('tab', { name: '草稿', selected: true })).toBeTruthy()
  await user.keyboard('{ArrowRight}')
  const tab = screen.getByRole('tab', { name: '打印', selected: true })
  expect(tab).toBe(document.activeElement)
  expect(screen.getByRole('tabpanel', { name: '打印' }).id).toBe(tab.getAttribute('aria-controls'))
  expect(screen.queryByRole('textbox')).toBeNull()
  await user.keyboard('{Home}')
  expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('纸灯')
})

it('受控页签将选择交给调用方', async () => {
  const change = vi.fn()
  const user = userEvent.setup()
  const { rerender } = render(<Tabs label="工作区" items={items} value="draft" onValueChange={change} />)
  await user.click(screen.getByRole('tab', { name: '打印' }))
  expect(change.mock.calls.at(-1)?.[0]).toBe('print')
  expect(screen.getByRole('tab', { name: '草稿', selected: true })).toBeTruthy()
  rerender(<Tabs label="工作区" items={items} value="print" onValueChange={change} />)
  expect(screen.getByRole('tabpanel', { name: '打印' }).textContent).toBe('纸张尺寸')
})
