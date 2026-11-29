import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Disclosure, Theme, type DesktopTheme } from '../src'

afterEach(cleanup)

it('键盘开合，折叠时移出焦点顺序，再展开保留输入', async () => {
  const user = userEvent.setup()
  render(<>
    <Disclosure label="尺寸"><input aria-label="宽度" /></Disclosure>
    <button>完成</button>
  </>)
  const toggle = screen.getByRole('button', { name: '尺寸', expanded: false })
  await user.tab()
  expect(document.activeElement).toBe(toggle)
  await user.keyboard('{Enter}')
  await user.tab()
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: '宽度' })
  expect(document.activeElement).toBe(input)
  await user.keyboard('80')
  await user.tab({ shift: true })
  await user.keyboard(' ')
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '完成' }))
  await user.click(toggle)
  expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('80')
})

it('受控开合和禁用由调用方决定', async () => {
  const change = vi.fn()
  const user = userEvent.setup()
  const { rerender } = render(<Disclosure label="尺寸" open={false} onOpenChange={change}>厘米</Disclosure>)
  await user.click(screen.getByRole('button', { name: '尺寸' }))
  expect(change.mock.calls[0][0]).toBe(true)
  expect(screen.getByRole('button', { expanded: false })).toBeTruthy()
  rerender(<Disclosure label="尺寸" open disabled onOpenChange={change}>厘米</Disclosure>)
  await user.click(screen.getByRole('button', { expanded: true }))
  expect(change).toHaveBeenCalledTimes(1)
})

it.each(['controlled', 'uncontrolled'])('切换外观时保留 %s 折叠区的状态和未保存输入', async mode => {
  const user = userEvent.setup()
  const sample = (theme: DesktopTheme) => <Theme theme={theme}>
    <Disclosure label="属性" open={mode === 'controlled' ? true : undefined}>
      <input aria-label="草稿" />
    </Disclosure>
  </Theme>
  const { rerender } = render(sample('graphite-sky'))
  if (mode === 'uncontrolled') await user.click(screen.getByRole('button', { name: '属性' }))
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: '草稿' })
  await user.type(input, '未保存')
  for (const theme of ['slate-indigo', 'gray-blue', 'graphite-sky'] as const) {
    rerender(sample(theme))
    expect(screen.getByRole('button', { name: '属性' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('textbox', { name: '草稿' })).toBe(input)
    expect(input.value).toBe('未保存')
    expect(document.activeElement).toBe(input)
  }
})
