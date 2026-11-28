import { useState } from 'react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { SegmentedControl } from '../src'

afterEach(cleanup)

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
