import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { useContext, type ReactNode } from 'react'
import { GlassMaterial, GlassSelection } from './glass-surface.js'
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
  const glass = useContext(GlassMaterial)
  return (
    <BaseTabs.Root className={cx('dk-tabs', className)} value={value}
      defaultValue={defaultValue} onValueChange={onValueChange}>
      <BaseTabs.List aria-label={label} className="dk-tab-list" activateOnFocus>
        {glass && <GlassSelection />}
        {items.map(item => (
          <BaseTabs.Tab key={item.value} value={item.value} disabled={item.disabled} className="dk-tab">
            {item.label}
          </BaseTabs.Tab>
        ))}
        {!glass && <BaseTabs.Indicator className="dk-tab-marker" />}
      </BaseTabs.List>
      {items.map(item => (
        <BaseTabs.Panel key={item.value} value={item.value} keepMounted className="dk-tab-page">
          {item.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  )
}
