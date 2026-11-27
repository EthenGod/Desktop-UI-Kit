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

  render(<Theme theme="audio" mode="system" role="group" aria-label="音频设置">
    <Theme theme="launcher" mode="light" role="group" aria-label="启动器" />
  </Theme>)
  const audio = screen.getByRole('group', { name: '音频设置' })
  const launcher = within(audio).getByRole('group', { name: '启动器' })
  expect(audio.dataset.dkTheme).toBe('audio')
  expect(audio.dataset.dkMode).toBe('light')
  expect(launcher.dataset.dkTheme).toBe('launcher')

  for (const prefersDark of [true, false]) {
    act(() => {
      darkMedia.matches = prefersDark
      darkMedia.dispatchEvent(Object.assign(new Event('change'), { matches: prefersDark, media: darkQuery }))
    })
    expect(audio.dataset.dkMode).toBe(prefersDark ? 'dark' : 'light')
    expect(launcher.dataset.dkMode).toBe('light')
  }
  expect(document.documentElement.hasAttribute('data-dk-theme')).toBe(false)
})

it('工具提示与抽屉挂载到最近的主题，打开时能同步切换明暗', async () => {
  const user = userEvent.setup()
  function Demo({ dark }: { dark: boolean }) {
    return <Theme theme="launcher" mode="light">
      <Theme theme="audio" mode={dark ? 'dark' : 'light'} role="group" aria-label="音频工具">
        <Tooltip label="显示设备详情"><Button>帮助</Button></Tooltip>
        <Dialog trigger="高级设置" title="音频选项" variant="sheet" />
      </Theme>
    </Theme>
  }
  const { rerender } = render(<Demo dark />)
  const scope = screen.getByRole('group', { name: '音频工具' })
  await user.tab()
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip.closest('[data-dk-theme]')).toBe(scope)
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  await user.tab()
  await user.keyboard('{Enter}')
  const sheet = await screen.findByRole('dialog', { name: '音频选项' })
  expect(sheet.closest('[data-dk-theme]')).toBe(scope)
  expect(scope.dataset.dkMode).toBe('dark')

  rerender(<Demo dark={false} />)
  expect(within(scope).getByRole('dialog', { name: '音频选项' })).toBe(sheet)
  expect(scope.dataset.dkMode).toBe('light')
})

it('初次渲染便打开的对话框也使用所在主题', async () => {
  render(<Theme theme="audio" mode="dark" role="group" aria-label="音频工具">
    <Dialog defaultOpen trigger="连接设备" title="选择设备" />
  </Theme>)
  const popup = await screen.findByRole('dialog', { name: '选择设备' })
  const scope = popup.closest<HTMLElement>('[data-dk-theme]')
  expect(scope?.dataset.dkTheme).toBe('audio')
  expect(scope?.dataset.dkMode).toBe('dark')
})
