import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
} from 'react'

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

export function Theme({ theme = 'launcher', mode = 'system', className, children, ...props }: ThemeProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const systemDark = useSyncExternalStore(subscribeToAppearance, systemPrefersDark, () => false)
  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  return (
    <ThemeContainer.Provider value={container}>
      <div {...props} ref={setContainer} className={['dk-theme', resolved, className].filter(Boolean).join(' ')}
        data-dk-theme={theme} data-dk-mode={resolved}>
        {children}
      </div>
    </ThemeContainer.Provider>
  )
}

export function useThemeContainer() {
  return useContext(ThemeContainer)
}
