import { SqlEditor } from 'icons'

import { QuerySearchParamsType } from '../UnifiedLogs.types'
import { getUnifiedLogsEditorSql, getUnifiedLogsEditorTimeRange } from './OpenInEditorButton.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useOpenLogsQuery } from '@/hooks/analytics/useOpenLogsQuery'

interface OpenInEditorButtonProps {
  searchParameters: QuerySearchParamsType
}

export const OpenInEditorButton = ({ searchParameters }: OpenInEditorButtonProps) => {
  const { openLogsQuery, destination, disabledReason } = useOpenLogsQuery()
  const label = `Open in ${destination}`

  return (
    <ButtonTooltip
      size="tiny"
      className="w-[26px]"
      icon={<SqlEditor className="text-foreground" />}
      aria-label={label}
      disabled={!!disabledReason}
      tooltip={{ content: { side: 'bottom', text: disabledReason ?? label } }}
      onClick={() =>
        openLogsQuery({
          sql: getUnifiedLogsEditorSql(searchParameters),
          timeRange: getUnifiedLogsEditorTimeRange(searchParameters),
        })
      }
    />
  )
}
