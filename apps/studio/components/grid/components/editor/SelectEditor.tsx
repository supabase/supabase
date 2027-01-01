import type { RenderEditCellProps } from 'react-data-grid'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from 'ui'

import { decodeEnumValue, encodeEnumValue, getEnumOptions } from '../../utils/enumSelect'

interface SelectEditorProps<TRow, TSummaryRow = unknown> extends RenderEditCellProps<
  TRow,
  TSummaryRow
> {
  isNullable?: boolean
  options: string[]
}

export function SelectEditor<TRow, TSummaryRow = unknown>({
  row,
  column,
  onRowChange,
  onClose,
  options,
  isNullable,
}: SelectEditorProps<TRow, TSummaryRow>) {
  const value = row[column.key as keyof TRow] as unknown as string | null

  function onChange(value: string) {
    onRowChange({ ...row, [column.key]: decodeEnumValue(value) }, true)
  }

  return (
    <Select
      name="select-editor"
      defaultValue={value == null ? 'null' : encodeEnumValue(value)}
      onValueChange={onChange}
    >
      <SelectTrigger
        style={{ width: `${column.width}px` }}
        onBlur={(event) => {
          // Opening the menu moves focus into the portal. Let focus leave the grid when it is closed.
          if (event.currentTarget.getAttribute('aria-expanded') === 'false') onClose(false, false)
        }}
      >
        <SelectValue id="select-editor" placeholder="NULL" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {isNullable ? <SelectItem value="null">NULL</SelectItem> : null}
          {getEnumOptions(options, isNullable ? 'NULL' : undefined).map(({ label, value }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
