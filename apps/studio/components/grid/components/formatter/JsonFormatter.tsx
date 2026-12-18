import { EmptyValue } from '../common/EmptyValue'
import { NullValue } from '../common/NullValue'
import type { MaskableFormatterProps } from './SensitiveColumnFormatter'

export const JsonFormatter = ({ row, column, isMasked }: MaskableFormatterProps) => {
  const value = row[column.key]

  if (value === null) return <NullValue />
  if (value === '') return <EmptyValue />
  if (isMasked) return <>••••••••</>

  // [Joshen] With reference to table-rows-query, we're only pulling max n characters on text/jsonb columns
  // If column value is longer, value will be concatenated with ..., and we just want to make sure the JSON
  // still renders seemingly like JSON in the grid
  const isTruncated = typeof value === 'string' && value.endsWith('...')
  if (isTruncated) return <>{value}</>

  try {
    const jsonValue = JSON.parse(value)
    return <>{JSON.stringify(jsonValue)}</>
  } catch (err) {
    return <>{JSON.stringify(value)}</>
  }
}
