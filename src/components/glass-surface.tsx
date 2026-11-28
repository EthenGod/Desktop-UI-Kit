import { createContext, useContext, useEffect, useRef, type ComponentPropsWithoutRef, type RefObject } from 'react'
import { cx } from './class-name.js'

export const GlassMaterial = createContext(false)

// Neutral channels leave the centre still. Opposite edges bend the backdrop in opposite directions.
const profile = [[0, 128], [3, 236], [9, 160], [16, 128], [84, 128], [91, 96], [97, 20], [100, 128]]
function gradientStops(channel: 'red' | 'green') {
  return profile.map(([offset, n]) => {
    const color = channel === 'red' ? `rgb(${n},0,0)` : `rgb(0,${n},0)`
    return `<stop offset="${offset}%" stop-color="${color}"/>`
  }).join('')
}
const displacement = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="x">${gradientStops('red')}</linearGradient>
      <linearGradient id="y" x2="0%" y2="100%">${gradientStops('green')}</linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#x)"/>
    <rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
  </svg>`
)

export function GlassFilter({ id }: { id: string }) {
  return <svg className="dk-filter-bank" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>{[{ key: id, strength: .055 }, { key: id + '-compact', strength: .18 }].map(({ key, strength }) => (
      <filter key={key} id={key} x="0" y="0" width="100%" height="100%"
        primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feImage href={displacement} width="1" height="1" preserveAspectRatio="none" result="offsets" />
        <feDisplacementMap in="SourceGraphic" in2="offsets" scale={strength} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}</defs>
  </svg>
}

type LightProps = { hostRef?: RefObject<HTMLElement | null> }

function PointerLight({ hostRef }: LightProps) {
  const layerRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const layer = layerRef.current!
    const host = hostRef?.current ?? layer.parentElement!
    const wave = layer.firstElementChild as HTMLSpanElement
    const win = host.ownerDocument.defaultView!
    const quiet = win.matchMedia?.('(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)')
    const abort = new win.AbortController()
    const listeners = { signal: abort.signal }
    let frame = 0
    let previousX: number | undefined
    let pulse: Animation | undefined

    host.setAttribute('data-dk-light-host', '')
    function reset() {
      win.cancelAnimationFrame(frame)
      layer.removeAttribute('data-lit')
      host.style.removeProperty('--dk-incline')
      pulse?.cancel()
      previousX = undefined
    }
    function eligible(event: Event) {
      const target = event.target as Element
      return !quiet?.matches && target.closest('[data-dk-light-host]') === host
        && target.closest('[data-dk-theme]') === host.closest('[data-dk-theme]')
        && !target.closest(':disabled, [data-disabled], [aria-disabled="true"], label:has(input:disabled)')
    }
    function position(x: number, y: number) {
      const rect = layer.getBoundingClientRect()
      layer.style.setProperty('--dk-light-x', (x - rect.left) + 'px')
      layer.style.setProperty('--dk-light-y', (y - rect.top) + 'px')
    }
    function move(event: PointerEvent) {
      if (!eligible(event) || event.pointerType === 'touch') { reset(); return }
      const { clientX, clientY, buttons } = event
      win.cancelAnimationFrame(frame)
      frame = win.requestAnimationFrame(() => {
        position(clientX, clientY)
        layer.setAttribute('data-lit', '')
        if (hostRef && buttons && previousX !== undefined) {
          const tilt = Math.max(-5, Math.min(5, (clientX - previousX) / 3))
          host.style.setProperty('--dk-incline', tilt + 'deg')
        }
        previousX = clientX
      })
    }
    function press(event: PointerEvent) {
      if (!eligible(event) || !event.isPrimary || event.button !== 0) return
      position(event.clientX, event.clientY)
      wave.style.left = hostRef ? '50%' : layer.style.getPropertyValue('--dk-light-x')
      wave.style.top = hostRef ? '50%' : layer.style.getPropertyValue('--dk-light-y')
      pulse?.cancel()
      pulse = wave.animate?.([
        { transform: 'scale(.08)', opacity: .8 },
        { transform: 'scale(1)', opacity: 0 },
      ], { duration: 410, easing: 'cubic-bezier(.18,.72,.25,1)' })
    }
    host.addEventListener('pointerenter', move, listeners)
    host.addEventListener('pointermove', move, listeners)
    host.addEventListener('pointerdown', press, listeners)
    host.addEventListener('pointerup', () => {
      win.cancelAnimationFrame(frame)
      previousX = undefined
      host.style.removeProperty('--dk-incline')
    }, listeners)
    host.addEventListener('pointerleave', reset, listeners)
    host.addEventListener('pointercancel', reset, listeners)
    quiet?.addEventListener('change', reset)
    return () => {
      abort.abort()
      quiet?.removeEventListener('change', reset)
      reset()
      host.removeAttribute('data-dk-light-host')
    }
  }, [hostRef])
  return <span ref={layerRef} className="dk-light-layer" aria-hidden="true"><span /></span>
}

export function GlassLight(props: LightProps) {
  return useContext(GlassMaterial) ? <PointerLight {...props} /> : null
}

export type GlassSurfaceProps = ComponentPropsWithoutRef<'div'>

export function GlassSurface({ children, className, ...props }: GlassSurfaceProps) {
  return <div {...props} className={cx('dk-glass-surface', className)}>
    {props.dangerouslySetInnerHTML ? undefined : <>{children}<GlassLight /></>}
  </div>
}
