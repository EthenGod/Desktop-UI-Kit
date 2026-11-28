import { Button as BaseButton } from '@base-ui/react/button'
import type { ComponentProps } from 'react'
import { GlassLight } from './glass-surface.js'
import { cx } from './class-name.js'

export type ButtonProps = Omit<ComponentProps<'button'>, 'aria-busy'> & {
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'default' | 'small' | 'icon'
  pending?: boolean
}
export function Button({ className, variant = 'outline', size = 'default', type = 'button', pending = false, disabled = false, ...props }: ButtonProps) {
  return <BaseButton {...props} type={type} className={cx('dk-button', className)} data-variant={variant}
    data-size={size} disabled={disabled || pending} focusableWhenDisabled={pending && !disabled}
    aria-busy={pending || undefined}>
    {props.dangerouslySetInnerHTML ? undefined : <>{props.children}<GlassLight /></>}
  </BaseButton>
}
