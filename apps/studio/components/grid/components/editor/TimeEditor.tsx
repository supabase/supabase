import { useRef } from 'react'
import type { RenderEditCellProps } from 'react-data-grid'

function autoFocusAndSelect(input: HTMLInputElement | null) {
  input?.focus()
  input?.select()
}

interface TimeEditorProps<TRow, TSummaryRow = unknown> extends RenderEditCellProps<
  TRow,
  TSummaryRow
> {
  hasTimeZone?: boolean
}

function BaseEditor<TRow, TSummaryRow = unknown>({
  row,
  column,
  hasTimeZone,
  onRowChange,
  onClose,
}: TimeEditorProps<TRow, TSummaryRow>) {
  const value = (row[column.key as keyof TRow] as string | null) ?? ''
  const clockTime = hasTimeZone ? value.split(/[.+-]/, 1)[0] : value
  // Keep the original fraction and offset even if the user clears the field mid-edit.
  const suffix = useRef(value.slice(clockTime.length))

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget.value
    if (input === '') {
      onRowChange({ ...row, [column.key]: null })
      return
    }

    const time = input.length === 5 ? `${input}:00` : input
    onRowChange({ ...row, [column.key]: time + suffix.current })
  }

  return (
    <input
      className="h-full w-full px-2"
      ref={autoFocusAndSelect}
      defaultValue={clockTime}
      onChange={handleChange}
      onBlur={() => onClose(true)}
      type="time"
      step="1"
    />
  )
}

export function TimeEditor<TRow, TSummaryRow = unknown>(
  props: RenderEditCellProps<TRow, TSummaryRow>
) {
  return <BaseEditor {...props} />
}

export function TimeWithTimezoneEditor<TRow, TSummaryRow = unknown>(
  props: RenderEditCellProps<TRow, TSummaryRow>
) {
  return <BaseEditor {...props} hasTimeZone />
}
