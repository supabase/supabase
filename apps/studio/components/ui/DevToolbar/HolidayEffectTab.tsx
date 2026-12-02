import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

import {
  HOLIDAY_EFFECTS,
  useHolidayEffect,
  type HolidayEffect,
} from '@/components/ui/Holiday/useHolidayEffect'

/**
 * Swaps the seasonal effect on the project homepage.
 *
 * Lives in the dev toolbar, which only ships to local and staging — this is a
 * knob for trying the effects out, not a user-facing setting. Whatever is
 * chosen here is what that browser renders, including in production builds,
 * because the preference is read from local storage rather than from the
 * toolbar itself.
 */
export const HolidayEffectTab = () => {
  const { effect, setEffect } = useHolidayEffect()
  const selected = HOLIDAY_EFFECTS.find((option) => option.value === effect)

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium text-foreground">Seasonal effect</h3>
        <p className="text-xs text-foreground-light">
          Shown on the project homepage while the holiday decorations are on.
        </p>
      </div>

      <Select value={effect} onValueChange={(value) => setEffect(value as HolidayEffect)}>
        <SelectTrigger className="w-60">
          <SelectValue placeholder="Select an effect" />
        </SelectTrigger>
        <SelectContent>
          {HOLIDAY_EFFECTS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selected !== undefined && (
        <p className="text-xs text-foreground-lighter">{selected.description}</p>
      )}
    </div>
  )
}
