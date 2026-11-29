import { useContext, useId, type ComponentProps } from 'react'
import { GlassMaterial } from './glass-surface.js'
import { cx } from './class-name.js'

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
  const glass = useContext(GlassMaterial)
  const isPicker = !props.multiple && (props.size ?? 0) <= 1
  const select = <select {...props} id={id ?? generated} data-dk-picker={isPicker || undefined}>
    {isPicker && glass && <>
      <hr hidden aria-hidden="true" className="dk-picker-glass" />
      <hr hidden aria-hidden="true" className="dk-picker-size" />
    </>}
    {children}
  </select>
  return <div className="dk-field">
    <label htmlFor={id ?? generated}>{label}</label>
    {isPicker ? <div className="dk-picker-anchor">{select}</div> : select}
  </div>
}
