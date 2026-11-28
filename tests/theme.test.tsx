import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Button, Dialog, Theme, Tooltip } from '../src'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('随系统模式实时更新，显式指定的嵌套主题独立生效', () => {
  const darkQuery = '(prefers-color-scheme: dark)'
  const darkMedia = Object.assign(new EventTarget(), { media: darkQuery, matches: false })
  vi.stubGlobal('matchMedia', (query: string) =>
    query === darkQuery ? darkMedia : Object.assign(new EventTarget(), { media: query, matches: false }))

  render(<Theme theme="audio" mode="system" role="group" aria-label="外层主题">
    <Theme theme="launcher" mode="light" role="group" aria-label="内层主题" />
  </Theme>)
  const outer = screen.getByRole('group', { name: '外层主题' })
  const inner = within(outer).getByRole('group', { name: '内层主题' })
  expect(outer.dataset.dkTheme).toBe('audio')
  expect(outer.dataset.dkMode).toBe('light')
  expect(inner.dataset.dkTheme).toBe('launcher')

  for (const prefersDark of [true, false]) {
    act(() => {
      darkMedia.matches = prefersDark
      darkMedia.dispatchEvent(Object.assign(new Event('change'), { matches: prefersDark, media: darkQuery }))
    })
    expect(outer.dataset.dkMode).toBe(prefersDark ? 'dark' : 'light')
    expect(inner.dataset.dkMode).toBe('light')
  }
  expect(document.documentElement.hasAttribute('data-dk-theme')).toBe(false)
})

it.each(['slate-indigo', 'graphite-sky'] as const)('%s 内的工具提示和抽屉跟随最近主题的明暗', async theme => {
  const user = userEvent.setup()
  function Demo({ dark }: { dark: boolean }) {
    return <Theme theme="gray-blue" mode="light">
      <Theme theme={theme} mode={dark ? 'dark' : 'light'} role="group" aria-label="设置面板">
        <Tooltip label="显示条目详情"><Button>帮助</Button></Tooltip>
        <Dialog trigger="高级设置" title="显示选项" variant="sheet" />
      </Theme>
    </Theme>
  }
  const { rerender } = render(<Demo dark />)
  const scope = screen.getByRole('group', { name: '设置面板' })
  await user.tab()
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip.closest('[data-dk-theme]')).toBe(scope)
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  await user.tab()
  await user.keyboard('{Enter}')
  const sheet = await screen.findByRole('dialog', { name: '显示选项' })
  expect(sheet.closest('[data-dk-theme]')).toBe(scope)
  expect(scope.dataset.dkMode).toBe('dark')

  rerender(<Demo dark={false} />)
  expect(within(scope).getByRole('dialog', { name: '显示选项' })).toBe(sheet)
  expect(scope.dataset.dkMode).toBe('light')
})

it('初次渲染便打开的对话框也使用所在主题', async () => {
  render(<Theme theme="slate-indigo" mode="dark" role="group" aria-label="设置面板">
    <Dialog defaultOpen trigger="选择分组" title="选择分组" />
  </Theme>)
  const popup = await screen.findByRole('dialog', { name: '选择分组' })
  const scope = popup.closest<HTMLElement>('[data-dk-theme]')
  expect(scope?.dataset.dkTheme).toBe('slate-indigo')
  expect(scope?.dataset.dkMode).toBe('dark')
})
