import { useParams } from '@tanstack/react-router'

import { DatabaseSelector } from '@/components/ui/DatabaseSelector'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

interface ReportHeaderProps {
  title: string
  showDatabaseSelector?: boolean
}

export const ReportHeader = ({ title, showDatabaseSelector }: ReportHeaderProps) => {
  const updateSearch = useUpdateSearch()
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })

  return (
    <div className="flex flex-row justify-between gap-4 items-center">
      <h1>{title}</h1>
      {showDatabaseSelector && (
        <DatabaseSelector
          onSelectId={(db) => {
            void updateSearch(
              { db: db !== ref ? db : undefined, chart: undefined },
              { replace: false }
            )
          }}
        />
      )}
    </div>
  )
}
