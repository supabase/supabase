import { useRef } from 'react'
import type { RenderEditCellProps } from 'react-data-grid'

function autoFocusAndSelect(input: HTMLInputElement | null) {
  input?.focus()
  input?.select()
}

export function NumberEditor<TRow, TSummaryRow = unknown>({
  row,
  column,
  onRowChange,
  onClose,
}: RenderEditCellProps<TRow, TSummaryRow>) {
  const originalRow = useRef(row)
  const value = row[column.key as keyof TRow] as unknown as string

  function handleInput(event: React.InputEvent<HTMLInputElement>) {
    const { validity, value } = event.currentTarget
    if (validity.badInput) {
      // The grid skips the commit only if it gets the original row object back.
      onRowChange(originalRow.current)
      return
    }

    onRowChange({ ...row, [column.key]: value === '' ? null : value })
  }

  function onBlur() {
    onClose(true)
  }

  return (
    <input
      className="h-full w-full px-2"
      ref={autoFocusAndSelect}
      defaultValue={value ?? ''}
      onInput={handleInput}
      onBlur={onBlur}
      type="number"
      aria-label={`${column.name} value`}
    />
  )
}
