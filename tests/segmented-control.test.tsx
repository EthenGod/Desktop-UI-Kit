import { useState } from 'react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { SegmentedControl, Theme } from '../src'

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

it('保留已选值，切换主题时首帧只装入对应的选中层', () => {
  const options = [{ value: 'a', label: '第一项' }, { value: 'b', label: '第二项' }]
  function Sample({ glass }: { glass: boolean }) {
    const [value] = useState(() => localStorage.getItem('test-segment') ?? 'a')
    return <Theme theme={glass ? 'graphite-sky' : 'slate-indigo'}>
      <SegmentedControl label="显示" value={value} options={options} onChange={() => {}} />
    </Theme>
  }
  localStorage.setItem('test-segment', 'b')
  // jsdom has no layout. Give both rendering paths the same measurable options.
  const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(60)
  const left = vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(65)
  try {
    const { container, rerender } = render(<Sample glass={false} />)
    for (const glass of [false, true, false, true]) {
      rerender(<Sample glass={glass} />)
      const rail = container.querySelector('.dk-segments')!
      expect(rail.hasAttribute('data-positioned')).toBe(!glass)
      expect(rail.querySelectorAll('.dk-selection-pane')).toHaveLength(glass ? 1 : 0)
      if (glass) expect(rail.querySelector<HTMLElement>('.dk-selection-pane')!.style.transform).toBe('translate(65px)')
      expect(screen.getByRole('radio', { name: '第二项', checked: true })).toBeTruthy()
    }
  } finally {
    left.mockRestore()
    width.mockRestore()
    localStorage.removeItem('test-segment')
  }
})
