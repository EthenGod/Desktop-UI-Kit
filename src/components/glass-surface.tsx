import { createContext, useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from './class-name.js'

export const GlassMaterial = createContext(false)
export type GlassSurfaceProps = ComponentPropsWithoutRef<'div'>

export function GlassSurface({ className, ...props }: GlassSurfaceProps) {
  return <div {...props} className={cx('dk-glass-surface', className)} />
}

/** One physical selection layer follows the active button, including interrupted transitions. */
export function GlassSelection() {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const surface = ref.current!
    const group = surface.parentElement!
    const win = group.ownerDocument.defaultView!
    function measure() {
      const selected = group.querySelector<HTMLElement>('button:is([aria-selected="true"],[aria-checked="true"])')
      surface.hidden = !selected
      if (!selected) return
      surface.style.width = selected.offsetWidth + 'px'
      surface.style.height = selected.offsetHeight + 'px'
      surface.style.transform = `translate(${selected.offsetLeft}px,${selected.offsetTop}px)`
    }
    measure()
    const ready = win.requestAnimationFrame(() => group.setAttribute('data-dk-selection-ready', ''))
    const resize = typeof win.ResizeObserver === 'function' ? new win.ResizeObserver(measure) : null
    function observeSizes() {
      resize?.disconnect()
      resize?.observe(group)
      group.querySelectorAll('button').forEach(item => resize?.observe(item))
      measure()
    }
    const changes = new win.MutationObserver(records => {
      if (records.some(change => change.type === 'childList')) observeSizes()
      else measure()
    })
    observeSizes()
    changes.observe(group, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'aria-selected'] })
    if (!resize) win.addEventListener('resize', measure)
    return () => {
      changes.disconnect()
      resize?.disconnect()
      win.removeEventListener('resize', measure)
      win.cancelAnimationFrame(ready)
      group.removeAttribute('data-dk-selection-ready')
    }
  }, [])
  return <span ref={ref} className="dk-selection-pane" aria-hidden="true" />
}
