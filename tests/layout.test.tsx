import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Button, Panel, SettingRow, Switch } from '../src'

afterEach(cleanup)

it('面板用标题命名分区，同页设置行保留自己的说明和操作', () => {
  render(<>
    <Panel title="外观" action={<Button>重置外观</Button>}>
      <SettingRow title="分组说明" description="在列表中显示说明。">
        <Switch label="显示分组说明" />
      </SettingRow>
    </Panel>
    <Panel title="常规"><Button>保存设置</Button></Panel>
  </>)

  const appearance = within(screen.getByRole('region', { name: '外观' }))
  expect(appearance.getByRole('heading', { name: '外观' }).tagName).toBe('H2')
  expect(appearance.getByRole('button', { name: '重置外观' })).toBeTruthy()
  expect(appearance.getByText('在列表中显示说明。')).toBeTruthy()
  expect(appearance.getByRole('switch', { name: '显示分组说明' })).toBeTruthy()
  expect(appearance.queryByRole('button', { name: '保存设置' })).toBeNull()
})
