import { RotateCcwIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { Badge, Button, cn, Input, Slider, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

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

export const DesignTokenRow = ({
  token,
  baseValue,
  overrideValue,
  onChange,
  onReset,
}: DesignTokenRowProps) => {
  const isOverridden = overrideValue !== undefined
  const { target, control } = token

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-6 px-4 py-3',
        isOverridden && 'bg-warning/5'
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className={cn('text-sm', isOverridden ? 'text-warning' : 'text-foreground')}>
            {token.label}
          </span>
          {isOverridden && <Badge variant="warning">Modified</Badge>}
        </div>
        <code
          data-code-style="plain"
          className="truncate font-mono text-xs text-foreground-lighter"
        >
          {target.type === 'var' ? token.id : `${target.selector} { ${target.property} }`}
        </code>
        {token.description && <p className="text-xs text-foreground-light">{token.description}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-2">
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
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="text"
              size="tiny"
              icon={<RotateCcwIcon />}
              aria-label={`Reset ${token.label}`}
              // Tooltip repeats the label; screen readers would read it twice
              aria-describedby={undefined}
              disabled={!isOverridden}
              className={cn('px-1', !isOverridden && 'invisible')}
              onClick={onReset}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom">Reset to default</TooltipContent>
        </Tooltip>
      </div>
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
    <>
      <Slider
        aria-label={label}
        className="w-48"
        min={min}
        max={max}
        step={step}
        value={[Math.min(max, Math.max(min, numericValue))]}
        onValueChange={([next]) => onChange(formatNumberValue(next, unit))}
      />
      <div className="flex w-44 items-center gap-1.5">
        <DraftInput
          type="number"
          aria-label={`${label} value`}
          className="w-24 font-mono"
          step={step}
          value={String(Number(numericValue.toFixed(4)))}
          isValid={(next) => next.trim() !== '' && Number.isFinite(Number(next))}
          onValueChange={(next) => onChange(formatNumberValue(Number(next), unit))}
        />
        <span className="font-mono text-xs text-foreground-lighter">{unit}</span>
        {pxHint && <span className="font-mono text-xs text-foreground-muted">{pxHint}</span>}
      </div>
    </>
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
  <>
    <input
      type="color"
      aria-label={`${label} color picker`}
      className="h-7 w-9 cursor-pointer rounded-sm border border-control bg-transparent p-0.5"
      // Resolve the live variable so the picker tracks colors derived from other tokens.
      value={resolveColorToHex(`var(${id})`)}
      onChange={(event) => onChange(event.target.value)}
    />
    <DraftInput
      aria-label={`${label} CSS color`}
      className="w-80 font-mono text-xs"
      value={value}
      title={value}
      isValid={isValidColor}
      onValueChange={onChange}
    />
  </>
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
        className="w-96 font-mono text-xs"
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
