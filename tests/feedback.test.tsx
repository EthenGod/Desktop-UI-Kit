import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Badge, Notice, Skeleton } from '../src'

afterEach(cleanup)

it('骨架切换时保留内容状态，并立即隐藏非活动层的交互和读屏语义', () => {
  const view = (loading: boolean) => <Skeleton loading={loading} label="正在读取">
    <input aria-label="草稿" defaultValue="原文" />
  </Skeleton>
  const { rerender } = render(view(false))
  const field = screen.getByRole<HTMLInputElement>('textbox', { name: '草稿' })
  field.value = '编辑中'
  rerender(view(true))
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(field.parentElement!.hasAttribute('inert')).toBe(true)
  expect(screen.getByRole('status').textContent).toBe('正在读取')
  rerender(view(false))
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.getByRole('textbox')).toBe(field)
  expect(field.value).toBe('编辑中')
  expect(field.parentElement!.hasAttribute('inert')).toBe(false)
})

it('标记只显示状态，提示按语气播报并保留操作按钮', () => {
  const view = (failed: boolean) => <>
    <Badge tone="warning">待保存</Badge>
    <Notice tone={failed ? 'danger' : 'success'} actions={<button>收起</button>}>
      {failed ? '保存失败' : '已保存'}
    </Notice>
  </>
  const { rerender } = render(view(false))
  expect(screen.getByText('待保存').getAttribute('data-tone')).toBe('warning')
  expect(screen.getByRole('status').textContent).toBe('已保存')
  expect(screen.getByRole('button', { name: '收起' }).closest('[role="status"]')).toBeNull()
  rerender(view(true))
  expect(screen.getByRole('alert').textContent).toBe('保存失败')
  expect(screen.queryByRole('status')).toBeNull()
})
