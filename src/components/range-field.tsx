import { useRef } from 'react'
import { Slider } from '@base-ui/react/slider'
import { GlassLight } from './glass-surface.js'
import { cx } from './class-name.js'

export type RangeFieldProps = {
  label: string
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  name?: string
  disabled?: boolean
  className?: string
}

export function RangeField({ label, unit, className, ...props }: RangeFieldProps) {
  const control = useRef<HTMLDivElement>(null)
  return (
    <Slider.Root<number> {...props} className={cx('dk-range', className)}>
      <div className="dk-range-heading">
        <Slider.Label>{label}</Slider.Label>
        <Slider.Value aria-hidden="true">{([value]) => unit ? value + ' ' + unit : value}</Slider.Value>
      </div>
      <Slider.Control ref={control} className="dk-range-control">
        <Slider.Track className="dk-range-track">
          <Slider.Indicator className="dk-range-fill" />
          <Slider.Thumb className="dk-range-thumb"
            getAriaValueText={unit ? value => value + ' ' + unit : undefined}>
            <GlassLight hostRef={control} />
          </Slider.Thumb>
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  )
}
