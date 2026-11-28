import { useId, useLayoutEffect, useRef } from 'react'
import { GlassLight } from './glass-surface.js'
import { cx } from './class-name.js'

export function SegmentedControl<Value extends string>({ label, name, className, value, options, onChange }: {
  label: string
  name?: string
  className?: string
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

  return <fieldset className={cx('dk-segmented', className)}><legend>{label}</legend><div ref={track} className="dk-segments">
    {options.map(option => <label key={option.value}><input type="radio" name={name ?? id} value={option.value}
      checked={value === option.value} disabled={option.disabled} onChange={() => onChange(option.value)} /><span>{option.label}</span></label>)}
    <GlassLight />
  </div></fieldset>
}
