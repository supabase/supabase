import { RotateCcwIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { Button, cn, Input, Slider } from 'ui'

import { resolveColorToHex } from './DesignTab.hooks'
import type { DesignToken, DesignTokenControl } from './DesignTab.types'
import { formatNumberValue, isSafeCssValue, parseNumberValue } from './DesignTab.utils'

interface DesignTokenRowProps {
  token: DesignToken
  /** Effective value on the page, used when there is no override. */
  baseValue: string | undefined
  overrideValue: string | undefined
  onChange: (value: string) => void
  onReset: () => void
}

// Rendered inside the design panel's iframe: portaled primitives (Tooltip, Select,
// Popover) would mount in the app document instead, so this sticks to inline controls
// and native title hints.
export const DesignTokenRow = ({
  token,
  baseValue,
  overrideValue,
  onChange,
  onReset,
}: DesignTokenRowProps) => {
  const isOverridden = overrideValue !== undefined
  const { target, control } = token
  const cssName = target.type === 'var' ? token.id : `${target.selector} { ${target.property} }`

  return (
    <div className={cn('flex flex-col gap-1.5 px-3 py-2.5', isOverridden && 'bg-warning/5')}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <span
            className={cn(
              'shrink-0 text-xs font-medium',
              isOverridden ? 'text-warning' : 'text-foreground'
            )}
          >
            {token.label}
          </span>
          <code
            data-code-style="plain"
            className="truncate font-mono text-xs text-foreground-muted"
            title={cssName}
          >
            {cssName}
          </code>
        </div>
        <Button
          variant="text"
          size="tiny"
          icon={<RotateCcwIcon />}
          aria-label={`Reset ${token.label}`}
          title="Reset to default"
          disabled={!isOverridden}
          className={cn('h-6 shrink-0 px-1', !isOverridden && 'invisible')}
          onClick={onReset}
        />
      </div>

      {control.type === 'number' && (
        <NumberControl
          label={token.label}
          control={control}
          value={overrideValue ?? baseValue}
          onChange={onChange}
        />
      )}
      {control.type === 'color' && (
        <ColorControl
          id={token.id}
          label={token.label}
          value={overrideValue ?? baseValue ?? ''}
          onChange={onChange}
        />
      )}
      {control.type === 'text' && (
        <TextControl
          id={token.id}
          label={token.label}
          presets={control.presets}
          value={overrideValue ?? baseValue ?? ''}
          onChange={onChange}
        />
      )}

      {token.description && <p className="text-xs text-foreground-lighter">{token.description}</p>}
    </div>
  )
}

/** Input that keeps the raw text while typing and only reports valid values. */
const DraftInput = ({
  value,
  isValid,
  onValueChange,
  ...props
}: Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> & {
  value: string
  isValid: (value: string) => boolean
  onValueChange: (value: string) => void
}) => {
  const [draft, setDraft] = useState<string>()

  return (
    <Input
      size="tiny"
      value={draft ?? value}
      onChange={(event) => {
        const next = event.target.value
        setDraft(next)
        if (isValid(next)) onValueChange(next)
      }}
      onBlur={() => setDraft(undefined)}
      {...props}
    />
  )
}

const NumberControl = ({
  label,
  control,
  value,
  onChange,
}: {
  label: string
  control: Extract<DesignTokenControl, { type: 'number' }>
  value: string | undefined
  onChange: (value: string) => void
}) => {
  const { unit, min, max, step, defaultValue } = control
  const numericValue =
    (value === undefined ? undefined : parseNumberValue(value, unit)) ?? defaultValue
  // Rem values read more naturally with their pixel size at the default root size.
  const pxHint = unit === 'rem' ? `${Number((numericValue * 16).toFixed(2))}px` : undefined

  return (
    <div className="flex items-center gap-2">
      <Slider
        aria-label={label}
        className="flex-1"
        min={min}
        max={max}
        step={step}
        value={[Math.min(max, Math.max(min, numericValue))]}
        onValueChange={([next]) => onChange(formatNumberValue(next, unit))}
      />
      <div className="flex shrink-0 items-center gap-1">
        <DraftInput
          type="number"
          aria-label={`${label} value`}
          className="w-20 font-mono"
          step={step}
          title={pxHint}
          value={String(Number(numericValue.toFixed(4)))}
          isValid={(next) => next.trim() !== '' && Number.isFinite(Number(next))}
          onValueChange={(next) => onChange(formatNumberValue(Number(next), unit))}
        />
        <span className="w-7 font-mono text-xs text-foreground-lighter" title={pxHint}>
          {unit}
        </span>
      </div>
    </div>
  )
}

const isValidColor = (value: string) =>
  isSafeCssValue(value) && typeof CSS !== 'undefined' && CSS.supports('color', value)

const ColorControl = ({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) => (
  <div className="flex items-center gap-2">
    <input
      type="color"
      aria-label={`${label} color picker`}
      className="h-7 w-9 shrink-0 cursor-pointer rounded-sm border border-control bg-transparent p-0.5"
      // Resolve the live variable so the picker tracks colors derived from other tokens.
      value={resolveColorToHex(`var(${id})`)}
      onChange={(event) => onChange(event.target.value)}
    />
    <DraftInput
      aria-label={`${label} CSS color`}
      className="min-w-0 flex-1 font-mono text-xs"
      value={value}
      title={value}
      isValid={isValidColor}
      onValueChange={onChange}
    />
  </div>
)

const TextControl = ({
  id,
  label,
  presets,
  value,
  onChange,
}: {
  id: string
  label: string
  presets: string[]
  value: string
  onChange: (value: string) => void
}) => {
  const listId = `design-token-presets-${id.replace(/^-+/, '')}`

  return (
    <>
      <DraftInput
        aria-label={label}
        className="w-full font-mono text-xs"
        list={listId}
        value={value}
        title={value}
        isValid={isSafeCssValue}
        onValueChange={onChange}
      />
      <datalist id={listId}>
        {presets.map((preset) => (
          <option key={preset} value={preset}>
            {preset}
          </option>
        ))}
      </datalist>
    </>
  )
}
