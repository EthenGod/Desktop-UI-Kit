import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Button, GlassSurface, Theme } from '../src'

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

it('玻璃滤镜各有作用域，嵌套和切换组件时按最近的主题渲染', () => {
  function Sample({ glass }: { glass: boolean }) {
    return <Theme theme={glass ? 'graphite-sky' : 'gray-blue'}>
      <GlassSurface role="group" aria-label="纸张"><Button>调整</Button></GlassSurface>
      <Theme theme="audio"><GlassSurface>普通卡片</GlassSurface></Theme>
      <Theme theme="graphite-sky"><GlassSurface>内页</GlassSurface></Theme>
    </Theme>
  }
  const { container, rerender } = render(<Sample glass />)
  const filters = [...container.querySelectorAll('filter')].map(el => el.id)
  expect(new Set(filters).size).toBe(4)
  expect([...container.querySelectorAll('filter')].every(f => f.getAttribute('primitiveUnits') === 'objectBoundingBox')).toBe(true)
  const surface = screen.getByRole('group', { name: '纸张' })
  expect(surface.closest<HTMLElement>('[data-dk-theme]')?.style.getPropertyValue('--dk-lens-filter')).toContain(filters[0])
  expect(surface.querySelectorAll('.dk-light-layer')).toHaveLength(2)
  expect(screen.getByText('普通卡片').querySelector('.dk-light-layer')).toBeNull()
  rerender(<Sample glass={false} />)
  expect(container.querySelectorAll('filter')).toHaveLength(2)
  expect(surface.querySelectorAll('.dk-light-layer')).toHaveLength(0)
  expect(surface.hasAttribute('data-dk-light-host')).toBe(false)
})

it('高光跟随指针，系统切换减少动态效果时停止反馈', async () => {
  const quiet = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', (query: string) => query.includes('reduced-motion') ? quiet : new EventTarget())
  render(<Theme theme="graphite-sky"><GlassSurface role="group" aria-label="样张">样张内容</GlassSurface></Theme>)
  const pane = screen.getByRole('group', { name: '样张' })
  const layer = pane.querySelector<HTMLElement>('.dk-light-layer')!
  fireEvent.pointerMove(pane, { clientX: 24, clientY: 12, pointerType: 'mouse' })
  await waitFor(() => expect(layer.style.getPropertyValue('--dk-light-x')).toBe('24px'))
  expect(layer.hasAttribute('data-lit')).toBe(true)
  quiet.matches = true
  quiet.dispatchEvent(new Event('change'))
  fireEvent.pointerMove(pane, { clientX: 60, clientY: 18, pointerType: 'mouse' })
  expect(layer.hasAttribute('data-lit')).toBe(false)
  expect(layer.style.getPropertyValue('--dk-light-x')).toBe('24px')
})
