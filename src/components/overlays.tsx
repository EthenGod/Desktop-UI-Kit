import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { cloneElement, isValidElement, useId, useState, type AriaAttributes, type ComponentProps, type ReactNode } from 'react'
import { useThemeContainer } from '../theme.js'
import { Button } from './button.js'
import { ScrollArea } from './scroll-area.js'

export function Tooltip({ label, children }: { label: string; children: ComponentProps<typeof BaseTooltip.Trigger>['render'] }) {
  const container = useThemeContainer()
  const id = useId()
  const [open, setOpen] = useState(false)
  // Base UI gives the rendered element's own attributes precedence.
  // Preserve an existing description when appending the open tooltip.
  const target = open && isValidElement<AriaAttributes>(children) && children.props['aria-describedby']
    ? cloneElement(children, { 'aria-describedby': children.props['aria-describedby'] + ' ' + id })
    : children

  return (
    <BaseTooltip.Root open={open} onOpenChange={setOpen}>
      <BaseTooltip.Trigger render={target} delay={500} aria-describedby={open ? id : undefined} />
      <BaseTooltip.Portal container={container}>
        <BaseTooltip.Positioner sideOffset={8} className="dk-tooltip-positioner">
          <BaseTooltip.Popup id={id} role="tooltip" className="dk-tooltip">{label}</BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

export type DialogProps = Pick<BaseDialog.Root.Props, 'open' | 'defaultOpen' | 'onOpenChange'> & {
  trigger: ReactNode
  title: string
  description?: string
  children?: ReactNode
  actions?: ReactNode
  closeLabel?: string
  variant?: 'dialog' | 'sheet'
}

export function Dialog({ trigger, title, description, children, actions, closeLabel = '关闭',
  variant = 'dialog', ...rootProps }: DialogProps) {
  const container = useThemeContainer()
  return (
    <BaseDialog.Root {...rootProps}>
      <BaseDialog.Trigger render={<Button />}>{trigger}</BaseDialog.Trigger>
      <BaseDialog.Portal container={container}>
        <BaseDialog.Backdrop className="dk-backdrop" />
        <BaseDialog.Popup className="dk-dialog" data-variant={variant}>
          <header className="dk-dialog-header">
            <BaseDialog.Title>{title}</BaseDialog.Title>
            {description && <BaseDialog.Description>{description}</BaseDialog.Description>}
          </header>
          {children != null && <ScrollArea className="dk-dialog-body" label={title + '内容'}>{children}</ScrollArea>}
          <div className="dk-dialog-actions">
            <BaseDialog.Close render={<Button />}>{closeLabel}</BaseDialog.Close>
            {actions}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
