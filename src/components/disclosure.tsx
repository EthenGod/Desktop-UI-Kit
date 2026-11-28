import { Collapsible } from '@base-ui/react/collapsible'
import type { ReactNode } from 'react'
import { GlassLight } from './glass-surface.js'
import { cx } from './class-name.js'

export type DisclosureProps = {
  label: string
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  className?: string
}

export function Disclosure({ label, children, className, ...props }: DisclosureProps) {
  return (
    <Collapsible.Root {...props} className={cx('dk-disclosure', className)}>
      <Collapsible.Trigger className="dk-disclosure-toggle">
        {label}<span aria-hidden="true" className="dk-disclosure-chevron" /><GlassLight />
      </Collapsible.Trigger>
      <Collapsible.Panel className="dk-disclosure-panel" keepMounted
        render={(panelProps, state) => <div {...panelProps} inert={!state.open} />}>
        <div className="dk-disclosure-content">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
