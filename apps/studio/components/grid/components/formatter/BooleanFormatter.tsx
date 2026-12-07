import { NullValue } from '../common/NullValue'
import type { MaskableFormatterProps } from './SensitiveColumnFormatter'

export const BooleanFormatter = ({ row, column, isMasked }: MaskableFormatterProps) => {
  const value = row[column.key] as boolean | null

  if (value === null) return <NullValue />
  if (isMasked) return <>••••••••</>
  return <>{value ? 'TRUE' : 'FALSE'}</>
}
