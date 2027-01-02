import { DatabaseSelector } from '@/components/ui/DatabaseSelector'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'

const { useSetQueryStates } = createQueryHooks()

interface ReportHeaderProps {
  title: string
  showDatabaseSelector?: boolean
}

export const ReportHeader = ({ title, showDatabaseSelector }: ReportHeaderProps) => {
  const setDatabase = useSetQueryStates(['db', 'chart'], { history: 'push' })
  const ref = useProjectRef()

  return (
    <div className="flex flex-row justify-between gap-4 items-center">
      <h1>{title}</h1>
      {showDatabaseSelector && (
        <DatabaseSelector
          onSelectId={(db) => {
            void setDatabase({ db: db !== ref ? db : null, chart: null })
          }}
        />
      )}
    </div>
  )
}
