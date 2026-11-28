import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { ReactNode } from 'react'
import { GlassLight } from './glass-surface.js'
import { cx } from './class-name.js'

export type TabsProps = {
  label: string
  items: ReadonlyArray<{ value: string; label: string; content: ReactNode; disabled?: boolean }>
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  className?: string
}

export function Tabs({ label, items, value, defaultValue, onValueChange, className }: TabsProps) {
  return (
    <BaseTabs.Root className={cx('dk-tabs', className)} value={value}
      defaultValue={defaultValue} onValueChange={onValueChange}>
      <BaseTabs.List aria-label={label} className="dk-tab-list" activateOnFocus>
        {items.map(item => (
          <BaseTabs.Tab key={item.value} value={item.value} disabled={item.disabled} className="dk-tab">
            {item.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator className="dk-tab-marker" />
        <GlassLight />
      </BaseTabs.List>
      {items.map(item => (
        <BaseTabs.Panel key={item.value} value={item.value} keepMounted className="dk-tab-page">
          {item.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  )
}
