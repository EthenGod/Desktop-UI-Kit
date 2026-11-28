import {
  createContext,
  useContext,
  useId,
  type CSSProperties,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
} from 'react'

import { GlassFilter, GlassMaterial } from './components/glass-surface.js'

export type DesktopTheme = 'gray-blue' | 'slate-indigo' | 'graphite-sky' | 'launcher' | 'audio'
export type ColorMode = 'system' | 'light' | 'dark'

export type ThemeProps = ComponentPropsWithoutRef<'div'> & {
  theme?: DesktopTheme
  mode?: ColorMode
}

const ThemeContainer = createContext<HTMLDivElement | null | undefined>(undefined)
const darkQuery = '(prefers-color-scheme: dark)'

function subscribeToAppearance(notify: () => void) {
  const media = window.matchMedia?.(darkQuery)
  media?.addEventListener('change', notify)
  return () => media?.removeEventListener('change', notify)
}

function systemPrefersDark() {
  return window.matchMedia?.(darkQuery).matches ?? false
}

export function Theme({ theme = 'launcher', mode = 'system', className, children, style, ...props }: ThemeProps) {
  const filterId = 'dk-lens-' + useId()
  const glass = theme === 'graphite-sky'
  const materialStyle = glass ? {
    ...style,
    '--dk-lens-filter': `url("#${filterId}")`,
    '--dk-control-lens': `url("#${filterId}-compact")`,
  } as CSSProperties : style
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const systemDark = useSyncExternalStore(subscribeToAppearance, systemPrefersDark, () => false)
  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  return (
    <ThemeContainer.Provider value={container}>
      <div {...props} ref={setContainer} className={['dk-theme', resolved, className].filter(Boolean).join(' ')}
        data-dk-theme={theme} data-dk-mode={resolved} style={materialStyle}>
        {glass && <GlassFilter id={filterId} />}
        <GlassMaterial.Provider value={glass}>{children}</GlassMaterial.Provider>
      </div>
    </ThemeContainer.Provider>
  )
}

export function useThemeContainer() {
  return useContext(ThemeContainer)
}
