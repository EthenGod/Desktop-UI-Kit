import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Switch } from '../src'

afterEach(cleanup)

it('开关支持空格和点击，表单收到选中的值', async () => {
  const user = userEvent.setup()
  render(<form aria-label="偏好设置"><Switch label="显示说明" name="showNotes" value="yes" /></form>)
  const form = screen.getByRole<HTMLFormElement>('form', { name: '偏好设置' })
  const control = screen.getByRole('switch', { name: '显示说明', checked: false })

  await user.tab()
  expect(document.activeElement).toBe(control)
  await user.keyboard(' ')
  expect(screen.getByRole('switch', { name: '显示说明', checked: true })).toBe(control)
  expect(new FormData(form).get('showNotes')).toBe('yes')
  await user.click(control)
  expect(screen.getByRole('switch', { name: '显示说明', checked: false })).toBe(control)
  expect(new FormData(form).has('showNotes')).toBe(false)
})

it('禁用和等待中的开关不触发值更新，解除等待后可继续使用', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const { rerender } = render(<Switch label="显示说明" disabled onCheckedChange={onChange} />)
  await user.click(screen.getByRole('switch', { name: '显示说明' }))
  rerender(<Switch label="显示说明" pending onCheckedChange={onChange} />)
  await user.click(screen.getByRole('switch', { name: '显示说明', busy: true, checked: false }))
  expect(onChange).not.toHaveBeenCalled()
  rerender(<Switch label="显示说明" onCheckedChange={onChange} />)
  await user.click(screen.getByRole('switch', { name: '显示说明' }))
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('switch', { name: '显示说明', checked: true })).toBeTruthy()
})
