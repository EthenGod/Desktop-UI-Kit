import { Switch as BaseSwitch } from '@base-ui/react/switch'


export function Switch({ label, pending = false, disabled = false, ...props }: Omit<BaseSwitch.Root.Props, 'className' | 'children'> & { label: string; pending?: boolean }) {
  return <BaseSwitch.Root {...props} aria-label={label} disabled={disabled || pending} aria-busy={pending || undefined} className="dk-switch">
    <BaseSwitch.Thumb className="dk-thumb" />
  </BaseSwitch.Root>
}
