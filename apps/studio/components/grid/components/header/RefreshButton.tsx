import { useQueryClient } from '@tanstack/react-query'
import { useParams } from 'common'
import { RefreshCwIcon } from 'lucide-react'
import { Button } from 'ui'

import { useTableIndexAdvisor } from '@/components/grid/context/TableIndexAdvisorContext'
import { Shortcut } from '@/components/ui/Shortcut'
import { tableRowKeys } from '@/data/table-rows/keys'

export type RefreshButtonProps = {
  tableId?: number
  isRefetching?: boolean
}

export const RefreshButton = ({ tableId, isRefetching }: RefreshButtonProps) => {
  const { ref } = useParams()
  const queryClient = useQueryClient()
  const { invalidate: invalidateIndexAdvisor } = useTableIndexAdvisor()
  const queryKey = tableRowKeys.tableRowsAndCount(ref, tableId)

  async function onClick() {
    await queryClient.invalidateQueries({ queryKey })
    await invalidateIndexAdvisor()
  }

  return (
    <Shortcut id={'table-editor.refresh'} onTrigger={onClick} side="bottom">
      <Button
        variant="outline"
        loading={isRefetching}
        icon={<RefreshCwIcon />}
        onClick={() => onClick()}
        className="w-7 p-0"
        aria-label="Refresh table data"
      />
    </Shortcut>
  )
}
