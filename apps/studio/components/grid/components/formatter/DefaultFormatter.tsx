import { EmptyValue } from '../common/EmptyValue'
import { NullValue } from '../common/NullValue'
import type { MaskableFormatterProps } from './SensitiveColumnFormatter'

export const DefaultFormatter = ({ row, column, isMasked }: MaskableFormatterProps) => {
  let value = row[column.key]

  if (value === null) return <NullValue />
  if (value === '') return <EmptyValue />
  if (isMasked) return <>••••••••</>
  if (typeof value == 'object' || Array.isArray(value)) {
    value = JSON.stringify(value)
  }
  return <>{value}</>
}
