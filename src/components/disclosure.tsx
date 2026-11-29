import { Button as BaseButton } from '@base-ui/react/button'
import { useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { GlassMaterial } from './glass-surface.js'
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

export function Disclosure({ label, children, className, open, defaultOpen = false, disabled, onOpenChange }: DisclosureProps) {
  const glass = useContext(GlassMaterial)
  const [local, setLocal] = useState(defaultOpen)
  const expanded = open ?? local
  // Render the initial native state, then keep details open until each exit finishes.
  const initiallyOpen = useRef(expanded)
  const id = useId()
  const ref = useRef<HTMLDetailsElement>(null)
  const current = useRef<Animation | null>(null)

  useLayoutEffect(() => {
    const details = ref.current!, panel = details.lastElementChild as HTMLDivElement
    const preference = details.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion:reduce)')
    const from = details.open ? panel.getBoundingClientRect().height : 0
    if (current.current) { current.current.onfinish = null; current.current.cancel(); current.current = null }
    details.open = true
    panel.hidden = false
    const to = expanded ? panel.firstElementChild!.getBoundingClientRect().height : 0
    function settle() {
      panel.hidden = !expanded
      details.open = expanded
      panel.style.removeProperty('height')
      current.current = null
    }
    if (preference?.matches || !panel.animate || Math.abs(from - to) < 1) { settle(); return }

    let animation: Animation | undefined
    if (glass) {
      panel.style.height = to + 'px'
      animation = panel.animate([{ height: from + 'px' }, { height: to + 'px' }], {
        duration: expanded ? 250 : 200, easing: expanded ? 'ease-out' : 'ease-in',
      })
    } else {
      panel.style.height = from + 'px'
      panel.getBoundingClientRect()
      panel.style.height = to + 'px'
      animation = panel.getAnimations().find(item => 'transitionProperty' in item && item.transitionProperty === 'height')
    }
    if (!animation) { settle(); return }
    current.current = animation
    animation.onfinish = settle
    function reduce() { if (preference?.matches) current.current?.finish() }
    preference?.addEventListener('change', reduce)
    return () => preference?.removeEventListener('change', reduce)
  }, [expanded, glass])
  useLayoutEffect(() => () => { current.current?.cancel() }, [])

  return <details className={cx('dk-disclosure', className)} ref={ref} open={initiallyOpen.current}>
    <BaseButton nativeButton={false} render={<summary />} disabled={disabled}
      className={glass ? 'dk-details-summary' : 'dk-disclosure-toggle'} aria-controls={id} aria-expanded={expanded}
      onClick={event => {
        event.preventDefault()
        if (open === undefined) setLocal(!expanded)
        onOpenChange?.(!expanded)
      }}>
      {glass ? <><strong>{label}</strong>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></>
        : <>{label}<span aria-hidden="true" className="dk-disclosure-chevron" /></>}
    </BaseButton>
    <div className={glass ? 'dk-details-body' : 'dk-disclosure-panel'} id={id} inert={!expanded}>
      <div className={glass ? 'dk-details-inner' : 'dk-disclosure-content'}>{children}</div>
    </div>
  </details>
}
