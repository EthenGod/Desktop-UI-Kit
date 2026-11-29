import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { RangeField } from '../src'

afterEach(cleanup)

it('方向键按步长调节，端点、读数和表单提交保持一致', async () => {
  const user = userEvent.setup()
  function Sample() {
    const [value, setValue] = useState(1)
    return <form aria-label="排版" onReset={() => setValue(1)}>
      <RangeField label="字距" name="spacing" unit="px" min={0} max={4} step={0.5}
        value={value} onValueChange={setValue} />
      <button type="reset">复位</button>
    </form>
  }
  render(<Sample />)
  const form = screen.getByRole<HTMLFormElement>('form')
  const slider = screen.getByRole<HTMLInputElement>('slider', { name: '字距' })
  await user.tab()
  expect(document.activeElement).toBe(slider)
  await user.keyboard('{ArrowRight}')
  expect(slider.valueAsNumber).toBe(1.5)
  expect(slider.getAttribute('aria-valuetext')).toBe('1.5 px')
  expect(new FormData(form).get('spacing')).toBe('1.5')
  await user.keyboard('{End}{ArrowRight}')
  expect(slider.valueAsNumber).toBe(4)
  await user.keyboard('{Home}')
  expect(slider.valueAsNumber).toBe(0)
  await user.click(screen.getByRole('button', { name: '复位' }))
  expect(new FormData(form).get('spacing')).toBe('1')
})

it('禁用时跳过焦点和表单提交', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  render(<form aria-label="排版">
    <RangeField label="宽度" name="width" value={40} disabled onValueChange={change} />
    <button>下一项</button>
  </form>)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '下一项' }))
  expect(new FormData(screen.getByRole<HTMLFormElement>('form')).has('width')).toBe(false)
  expect(change).not.toHaveBeenCalled()
})
