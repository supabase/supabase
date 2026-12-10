import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

export type AccessLevel = 'No access' | 'Read only' | 'Write' | 'Read and write'

export function AccessLevelDropdown({
  permission,
  levels,
  value,
  disabled,
  disabledLevels = [],
  onChange,
  invalid,
  describedBy,
}: {
  permission: string
  levels: readonly AccessLevel[]
  value: AccessLevel
  invalid?: boolean
  describedBy?: string
  disabled?: boolean
  disabledLevels?: readonly AccessLevel[]
  onChange: (level: AccessLevel) => void
}) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        const level = levels.find((level) => level === next)
        if (level) onChange(level)
      }}
    >
      <SelectTrigger
        className="w-full sm:w-40"
        aria-label={permission}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      >
        {disabled ? 'Unavailable' : <SelectValue />}
      </SelectTrigger>
      <SelectContent align="end">
        {levels.map((level) => (
          <SelectItem key={level} value={level} disabled={disabledLevels.includes(level)}>
            {level}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
