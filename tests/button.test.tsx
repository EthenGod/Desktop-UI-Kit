import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Button } from '../src'

afterEach(cleanup)

it('按钮接受键盘激活，等待时保留焦点并阻止重复操作', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  function SaveButtons() {
    const [saving, setSaving] = useState(false)
    function save() {
      setSaving(true)
      onSave()
    }
    return <>
      <Button disabled onClick={onSave}>暂不可用</Button>
      <Button pending={saving} onClick={save}>保存</Button>
      <Button>返回</Button>
    </>
  }
  render(<SaveButtons />)
  const save = screen.getByRole('button', { name: '保存' })

  await user.click(screen.getByRole('button', { name: '暂不可用' }))
  await user.tab()
  expect(document.activeElement).toBe(save)
  await user.keyboard('{Enter}')
  expect(onSave).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button', { name: '保存', busy: true })).toBe(save)
  expect(document.activeElement).toBe(save)
  await user.keyboard(' ')
  await user.click(save)
  expect(onSave).toHaveBeenCalledTimes(1)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '返回' }))
})
