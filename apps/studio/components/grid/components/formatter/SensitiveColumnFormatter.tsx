import type { ComponentType, PropsWithChildren } from 'react'
import type { RenderCellProps } from 'react-data-grid'

import type { SupaRow } from '../../types'
import { isColumnMasked } from '../../utils/sensitive-data'
import { ForeignKeyFormatter } from './ForeignKeyFormatter'
import { useTableEditorTableStateSnapshot } from '@/state/table-editor-table'

type CellProps = RenderCellProps<SupaRow, unknown>
export type MaskableFormatterProps = PropsWithChildren<CellProps> & { isMasked: boolean }

export const SensitiveColumnFormatter = ({
  Formatter,
  ...props
}: CellProps & { Formatter: ComponentType<MaskableFormatterProps> }) => {
  const { sensitiveDataColumns, temporarilyRevealedColumns } = useTableEditorTableStateSnapshot()
  const isMasked = isColumnMasked(
    props.column.key,
    sensitiveDataColumns,
    temporarilyRevealedColumns
  )
  return <Formatter {...props} isMasked={isMasked} />
}

export const SensitiveForeignKeyFormatter = (props: CellProps & { tableId?: number }) => {
  const { sensitiveDataColumns, temporarilyRevealedColumns } = useTableEditorTableStateSnapshot()
  const isMasked = isColumnMasked(
    props.column.key,
    sensitiveDataColumns,
    temporarilyRevealedColumns
  )
  return (
    <ForeignKeyFormatter
      {...props}
      isMasked={isMasked}
      sourceSensitiveColumns={sensitiveDataColumns}
      sourceTemporarilyRevealedColumns={temporarilyRevealedColumns}
    />
  )
}
