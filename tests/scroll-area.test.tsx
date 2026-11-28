import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { ScrollArea } from '../src'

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
