import { NullValue } from '../common/NullValue'
import type { MaskableFormatterProps } from './SensitiveColumnFormatter'
import { convertByteaToHex } from '@/components/interfaces/TableGridEditor/SidePanelEditor/RowEditor/RowEditor.utils'

export const BinaryFormatter = ({ row, column, isMasked }: MaskableFormatterProps) => {
  const value = row[column.key]

  if (!value) return <NullValue />
  if (isMasked) return <>••••••••</>
  const binaryValue = convertByteaToHex(value)
  return <>{binaryValue}</>
}
