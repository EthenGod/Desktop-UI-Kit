import { useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Button, Disclosure, GlassSurface, RangeField, SegmentedControl, Tabs, Theme } from '../src'

afterEach(cleanup)
const options = [{ value: 'a', label: '一' }, { value: 'b', label: '二', disabled: true }, { value: 'c', label: '三' }]

it('玻璃分段保留方向键、禁用项、表单值和复位，嵌套主题独立', async () => {
  const user = userEvent.setup()
  function Sample() {
    const [value, setValue] = useState('a')
    return <Theme theme="graphite-sky"><form aria-label="选择" onReset={() => setValue('a')}>
      <SegmentedControl label="布局" name="layout" options={options} value={value} onChange={setValue} />
      <Theme theme="audio"><SegmentedControl label="子窗口" options={options} value="a" onChange={() => {}} /></Theme>
      <button type="reset">复位</button></form></Theme>
  }
  render(<Sample />)
  const group = screen.getByRole('radiogroup', { name: '布局' })
  expect(group.firstElementChild?.className).toBe('dk-selection-pane')
  const last = within(group).getByRole('radio', { name: '三' })
  await user.tab()
  await user.keyboard('{ArrowRight}')
  expect(last).toBe(document.activeElement)
  expect(last.getAttribute('aria-checked')).toBe('true')
  const form = screen.getByRole<HTMLFormElement>('form')
  expect(new FormData(form).get('layout')).toBe('c')
  expect(within(screen.getByRole('group', { name: '子窗口' })).getByRole('radio', { name: '一' }).tagName).toBe('INPUT')
  await user.click(screen.getByText('复位'))
  expect(new FormData(form).get('layout')).toBe('a')
})

it('数值输入提交带步长的受控值，滑块和填充位于同一轨道', () => {
  const change = vi.fn()
  function Sample({ disabled = false }) {
    const [value, set] = useState(1)
    return <Theme theme="graphite-sky"><form aria-label="设置">
      <RangeField label="间距" value={value} min={0} max={3} step={0.5} unit="px" name="gap" disabled={disabled}
        onValueChange={next => { set(next); change(next) }} />
      </form></Theme>
  }
  const { rerender, container } = render(<Sample />)
  expect(container.querySelector('.dk-slider-rail > .dk-slider-fill-clip > .dk-slider-fill')).toBeTruthy()
  expect(container.querySelector('.dk-slider-rail > .dk-slider-thumb')).toBeTruthy()
  const input = screen.getByRole('slider', { name: '间距' })
  fireEvent.change(input, { target: { value: '1.5' } })
  expect(change).toHaveBeenCalledWith(1.5)
  expect(input.getAttribute('aria-valuetext')).toBe('1.5 px')
  const form = screen.getByRole<HTMLFormElement>('form')
  expect(new FormData(form).get('gap')).toBe('1.5')
  rerender(<Sample disabled />)
  expect(new FormData(form).has('gap')).toBe(false)
})

it('控件支持纯 DOM 环境、受控展开、切换主题和外部更新页签', async () => {
  const change = vi.fn(), user = userEvent.setup()
  function Sample({ glass, open }: { glass: boolean; open: boolean }) {
    return <Theme theme={glass ? 'graphite-sky' : 'gray-blue'}><GlassSurface role="group" aria-label="样张">
      <Disclosure label="属性" open={open} onOpenChange={change}><Button>修改</Button></Disclosure>
      <Tabs label="位置" value={open ? 'b' : 'a'} items={[
        { value: 'a', label: '上', content: '上方' }, { value: 'b', label: '下', content: '下方' },
      ]} /></GlassSurface></Theme>
  }
  const { container, rerender } = render(<Sample glass open={false} />)
  const toggle = screen.getByRole('button', { name: '属性' })
  await user.click(toggle)
  expect(change).toHaveBeenCalledWith(true)
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  rerender(<Sample glass open />)
  expect(screen.getByRole('tab', { name: '下', selected: true })).toBeTruthy()
  expect(screen.getByRole('button', { name: '修改' })).toBeTruthy()
  expect(container.querySelector('details[open]')).toBeTruthy()
  rerender(<Sample glass={false} open />)
  expect(container.querySelectorAll('.dk-selection-pane,.dk-details-summary')).toHaveLength(0)
  expect(screen.getByRole('tab', { name: '下', selected: true })).toBeTruthy()
})
