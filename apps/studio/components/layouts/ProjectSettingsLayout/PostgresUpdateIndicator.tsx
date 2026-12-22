import { hasNewerProjectImage } from '@/components/interfaces/Settings/ServiceVersions/ServiceVersions.utils'
import { StateDot } from '@/components/ui/StateDot'
import { useProjectUpgradeEligibilityQuery } from '@/data/config/project-upgrade-eligibility-query'

export const PostgresUpdateIndicator = ({ projectRef }: { projectRef: string }) => {
  const { data, isSuccess } = useProjectUpgradeEligibilityQuery({ projectRef })

  if (!isSuccess || !hasNewerProjectImage(data)) return null

  return (
    <StateDot variant="default" className="relative" labelClassName="sr-only">
      Postgres update available
    </StateDot>
  )
}
