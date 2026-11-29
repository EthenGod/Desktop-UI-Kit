import { useContext, useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { GlassMaterial, GlassSelection } from './glass-surface.js'
import { cx } from './class-name.js'

export function SegmentedControl<Value extends string>({ label, name, className, value, options, onChange }: {
  label: string
  name?: string
  className?: string
  value: Value
  options: ReadonlyArray<{ value: Value; label: string; disabled?: boolean }>
  onChange: (value: Value) => void
}) {
  const glass = useContext(GlassMaterial)
  const id = useId()
  const track = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(false)
  const previousGlass = useRef(glass)
  function choose(next: Value) {
    if (value === next) return
    const group = track.current
    restoreFocus.current = !!group?.contains(group.ownerDocument.activeElement)
    onChange(next)
    queueMicrotask(() => { restoreFocus.current = false })
  }
  useLayoutEffect(() => {
    const group = track.current
    if (previousGlass.current !== glass && restoreFocus.current && group && group.ownerDocument.activeElement === group.ownerDocument.body) {
      group.querySelector<HTMLElement>('button[aria-checked="true"], input:checked')?.focus({ preventScroll: true })
    }
    previousGlass.current = glass
  }, [glass])
  useLayoutEffect(() => {
    if (glass) return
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
  }, [value, options, glass])

  if (glass) {
    const enabled = options.filter(option => !option.disabled)
    const active = enabled.find(option => option.value === value) ?? enabled[0]
    function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
      const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
      const direction = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[event.key]
      if (!direction && event.key !== 'Home' && event.key !== 'End') return
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1
        : (index + direction! + enabled.length) % enabled.length
      event.preventDefault()
      track.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')[next]?.focus()
      choose(enabled[next].value)
    }
    return <fieldset className={cx('dk-segmented', className)}><legend id={id}>{label}</legend>
      <div key="glass" className="dk-segments" ref={track} role="radiogroup" aria-labelledby={id}>
        <GlassSelection />
        {options.map(option => <button key={option.value} type="button" role="radio"
          aria-checked={value === option.value} disabled={option.disabled} tabIndex={option === active ? 0 : -1}
          onKeyDown={event => navigate(event, enabled.indexOf(option))}
          onClick={() => choose(option.value)}>{option.label}</button>)}
      </div>
      {name && enabled.some(option => option.value === value) && <input type="hidden" name={name} value={value} />}
    </fieldset>
  }
  return <fieldset className={cx('dk-segmented', className)}><legend>{label}</legend><div key="native" ref={track} className="dk-segments">
    {options.map(option => <label key={option.value}><input type="radio" name={name ?? id} value={option.value}
      checked={value === option.value} disabled={option.disabled} onChange={() => choose(option.value)} /><span>{option.label}</span></label>)}
  </div></fieldset>
}
