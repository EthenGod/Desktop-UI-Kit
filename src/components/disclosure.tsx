import { Collapsible } from '@base-ui/react/collapsible'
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

export function Disclosure({ label, children, className, ...props }: DisclosureProps) {
  if (useContext(GlassMaterial)) return <GlassDisclosure {...props} label={label} className={className}>{children}</GlassDisclosure>
  return (
    <Collapsible.Root {...props} className={cx('dk-disclosure', className)}>
      <Collapsible.Trigger className="dk-disclosure-toggle">
        {label}<span aria-hidden="true" className="dk-disclosure-chevron" />
      </Collapsible.Trigger>
      <Collapsible.Panel className="dk-disclosure-panel" keepMounted
        render={(panelProps, state) => <div {...panelProps} inert={!state.open} />}>
        <div className="dk-disclosure-content">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

function GlassDisclosure({ label, children, className, open, defaultOpen, disabled, onOpenChange }: DisclosureProps) {
  const [local, setLocal] = useState(defaultOpen ?? false)
  const expanded = open ?? local
  const id = useId()
  const ref = useRef<HTMLDetailsElement>(null)
  const current = useRef<Animation | null>(null)
  useLayoutEffect(() => {
    const details = ref.current!, panel = details.lastElementChild as HTMLDivElement
    const preference = details.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion:reduce)')
    const from = details.open ? panel.getBoundingClientRect().height : 0
    if (current.current) { current.current.onfinish = null; current.current.cancel(); current.current = null }
    details.open = true
    panel.inert = !expanded
    const to = expanded ? panel.firstElementChild!.getBoundingClientRect().height : 0
    function settle() {
      details.open = expanded
      panel.style.removeProperty('height')
      current.current = null
    }
    if (preference?.matches || !panel.animate || Math.abs(from - to) < 1) { settle(); return }
    panel.style.height = to + 'px'
    const animation = panel.animate([{ height: from + 'px' }, { height: to + 'px' }], {
      duration: expanded ? 250 : 200, easing: expanded ? 'ease-out' : 'ease-in',
    })
    current.current = animation
    animation.onfinish = settle
    function reduce() { if (preference?.matches && current.current) current.current.finish() }
    preference?.addEventListener('change', reduce)
    return () => preference?.removeEventListener('change', reduce)
  }, [expanded])
  useLayoutEffect(() => () => { current.current?.cancel() }, [])
  return <details className={cx('dk-disclosure', className)} ref={ref}>
    <summary role="button" className="dk-details-summary" aria-controls={id} aria-expanded={expanded}
      aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : 0} onClick={event => {
        event.preventDefault()
        if (disabled) return
        if (open === undefined) setLocal(!expanded)
        onOpenChange?.(!expanded)
      }}>
      <strong>{label}</strong>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </summary>
    <div className="dk-details-body" id={id}><div className="dk-details-inner">{children}</div></div>
  </details>
}
