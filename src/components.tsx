import { Button as BaseButton } from '@base-ui/react/button'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { cloneElement, isValidElement, useId, useLayoutEffect, useRef, useState, type AriaAttributes, type ComponentProps, type ReactNode } from 'react'
import { useThemeContainer } from './theme.js'

const cx = (name: string, className?: string) => className ? name + ' ' + className : name

export type ButtonProps = Omit<ComponentProps<'button'>, 'aria-busy'> & {
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'default' | 'small' | 'icon'
  pending?: boolean
}
export function Button({ className, variant = 'outline', size = 'default', type = 'button', pending = false, disabled = false, ...props }: ButtonProps) {
  return <BaseButton {...props} type={type} className={cx('dk-button', className)} data-variant={variant}
    data-size={size} disabled={disabled || pending} focusableWhenDisabled={pending && !disabled}
    aria-busy={pending || undefined} />
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return <section className="dk-section" aria-labelledby={id}><h2 id={id}>{title}</h2><div className="dk-panel">{children}</div></section>
}

export function SettingRow({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return <div className="dk-row"><div className="dk-row-text"><div>{title}</div>{description && <div className="dk-muted">{description}</div>}</div>
    <div className="dk-row-action">{children}</div></div>
}

export function Switch({ label, pending = false, disabled = false, ...props }: Omit<BaseSwitch.Root.Props, 'className' | 'children'> & { label: string; pending?: boolean }) {
  return <BaseSwitch.Root {...props} aria-label={label} disabled={disabled || pending} aria-busy={pending || undefined} className="dk-switch">
    <BaseSwitch.Thumb className="dk-thumb" />
  </BaseSwitch.Root>
}

type InputProps = ComponentProps<'input'> & { label: string; error?: string; description?: string }
export function TextField({ label, error, description, id, className, 'aria-describedby': describedBy, ...props }: InputProps) {
  const generated = useId()
  const inputId = id ?? generated
  const detail = [describedBy, description && inputId + '-description', error && inputId + '-error'].filter(Boolean).join(' ')
  return <div className={cx('dk-field', className)}>
    <label htmlFor={inputId}>{label}</label><input {...props} id={inputId} aria-invalid={error ? true : props['aria-invalid']} aria-describedby={detail || undefined} />
    {description && <div id={inputId + '-description'} className="dk-muted">{description}</div>}
    {error && <div id={inputId + '-error'} className="dk-error">{error}</div>}
  </div>
}

export function SelectField({ label, id, children, ...props }: ComponentProps<'select'> & { label: string }) {
  const generated = useId()
  const isPicker = !props.multiple && (props.size ?? 0) <= 1
  return <div className="dk-field">
    <label htmlFor={id ?? generated}>{label}</label>
    <select {...props} id={id ?? generated} data-dk-picker={isPicker || undefined}>
      {children}
    </select>
  </div>
}

export function SegmentedControl<Value extends string>({ label, name, value, options, onChange }: {
  label: string
  name?: string
  value: Value
  options: ReadonlyArray<{ value: Value; label: string; disabled?: boolean }>
  onChange: (value: Value) => void
}) {
  const id = useId()
  const track = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const rail = track.current!
    const selected = rail.querySelector<HTMLInputElement>('input:checked')?.parentElement
    function measure() {
      if (!selected?.offsetWidth) {
        rail.removeAttribute('data-positioned')
        return
      }
      rail.style.setProperty('--dk-segment-x', selected.offsetLeft + 'px')
      rail.style.setProperty('--dk-segment-y', selected.offsetTop + 'px')
      rail.style.setProperty('--dk-segment-w', selected.offsetWidth + 'px')
      rail.style.setProperty('--dk-segment-h', selected.offsetHeight + 'px')
      rail.setAttribute('data-positioned', '')
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    for (const item of rail.children) observer.observe(item)
    return () => observer.disconnect()
  }, [value, options])

  return <fieldset className="dk-segmented"><legend>{label}</legend><div ref={track} className="dk-segments">
    {options.map(option => <label key={option.value}><input type="radio" name={name ?? id} value={option.value}
      checked={value === option.value} disabled={option.disabled} onChange={() => onChange(option.value)} /><span>{option.label}</span></label>)}
  </div></fieldset>
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'warning'; children: ReactNode }) {
  return <span className="dk-badge" data-tone={tone}>{children}</span>
}

export function Notice({ tone = 'info', children, actions }: {
  tone?: 'info' | 'success' | 'warning' | 'danger'; children: ReactNode; actions?: ReactNode
}) {
  return <div className="dk-notice" data-tone={tone}>
    <p role={tone === 'danger' ? 'alert' : 'status'}>{children}</p>{actions && <div>{actions}</div>}
  </div>
}

export function Skeleton({ label = '加载中', rows = 3 }: { label?: string; rows?: number }) {
  return <div className="dk-skeleton" role="status"><span className="dk-sr-only">{label}</span>
    <div aria-hidden="true">{Array.from({ length: rows }, (_, index) => <span key={index} />)}</div></div>
}

export function ScrollArea({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <BaseScrollArea.Root className={cx('dk-scroll-frame', className)}>
    <BaseScrollArea.Viewport className="dk-scroll" role="region" aria-label={label}>
      <BaseScrollArea.Content className="dk-scroll-content" style={{ minWidth: 0 }}>{children}</BaseScrollArea.Content>
    </BaseScrollArea.Viewport>
    <BaseScrollArea.Scrollbar className="dk-scrollbar">
      <BaseScrollArea.Thumb className="dk-scroll-thumb" />
    </BaseScrollArea.Scrollbar>
    <BaseScrollArea.Scrollbar orientation="horizontal" className="dk-scrollbar">
      <BaseScrollArea.Thumb className="dk-scroll-thumb" />
    </BaseScrollArea.Scrollbar>
    <BaseScrollArea.Corner />
  </BaseScrollArea.Root>
}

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
