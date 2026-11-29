import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { SelectField, TextField, Theme } from '../src'

afterEach(cleanup)

it('输入框保留外部说明和标签，修正输入后移除错误状态', async () => {
  const user = userEvent.setup()
  function NameField() {
    const [value, setValue] = useState('')
    return <>
      <p id="public-hint">名称会显示在分组列表中。</p>
      <TextField label="显示名称" description="最多两个字。" aria-describedby="public-hint"
        value={value} onChange={event => setValue(event.target.value)}
        error={value.length > 2 ? '名称过长。' : undefined} />
    </>
  }
  render(<NameField />)
  const description = '名称会显示在分组列表中。 最多两个字。'
  const field = screen.getByRole('textbox', { name: '显示名称', description })
  await user.click(screen.getByText('显示名称'))
  expect(document.activeElement).toBe(field)
  await user.keyboard('示例一')
  expect(screen.getByRole('textbox', { name: '显示名称', description: description + ' 名称过长。' })).toBe(field)
  expect(field.getAttribute('aria-invalid')).toBe('true')
  await user.keyboard('{Backspace}')
  expect(screen.getByRole('textbox', { name: '显示名称', description })).toBe(field)
  expect(field.hasAttribute('aria-invalid')).toBe(false)
  expect(screen.queryByText('名称过长。')).toBeNull()
})

it('原生选择框按标签可访问，并通知使用方选择结果', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  render(<SelectField label="默认分组" defaultValue="system" onChange={event => onSelect(event.target.value)}>
    <option value="system">概览</option>
    <option value="forms">表单</option>
  </SelectField>)
  await user.selectOptions(screen.getByRole('combobox', { name: '默认分组' }), 'forms')
  expect(onSelect).toHaveBeenCalledWith('forms')
  expect(screen.getByRole('option', { name: '表单', selected: true })).toBeTruthy()
})

it.each(['gray-blue', 'graphite-sky'] as const)('%s 的单选菜单保留表单提交和重置，多选框仍使用原生列表', async theme => {
  const user = userEvent.setup()
  render(<Theme theme={theme}><form aria-label="分组">
    <SelectField label="默认" name="default" defaultValue="a">
      <optgroup label="可用"><option value="a">一</option><option value="b">二</option></optgroup>
    </SelectField>
    <SelectField label="收藏" name="favorites" multiple defaultValue={['a']}>
      <option value="a">一</option><option value="b">二</option>
    </SelectField>
    <button type="reset">重置</button>
  </form></Theme>)
  const form = screen.getByRole<HTMLFormElement>('form', { name: '分组' })
  const single = screen.getByRole('combobox', { name: '默认' })
  const multiple = screen.getByRole('listbox', { name: '收藏' })
  expect(screen.getAllByRole('option')).toHaveLength(4)
  expect(single.hasAttribute('data-dk-picker')).toBe(true)
  expect(multiple.hasAttribute('data-dk-picker')).toBe(false)
  await user.selectOptions(single, 'b')
  await user.selectOptions(multiple, 'b')
  expect(new FormData(form).get('default')).toBe('b')
  expect(new FormData(form).getAll('favorites')).toEqual(['a', 'b'])
  await user.click(screen.getByRole('button', { name: '重置' }))
  expect(new FormData(form).get('default')).toBe('a')
  expect(new FormData(form).getAll('favorites')).toEqual(['a'])
})
