import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { type RecommendedComputeForReadReplicas } from '../recommendCompute'
import { BLOCKER_CONTENT, type BlockerContext } from './ReadReplicaEligibilityWarnings.constants'
import {
  getEligibilityBlockers,
  type EligibilityBlockerKey,
} from './ReadReplicaEligibilityWarnings.utils'
import { useCheckEligibilityDeployReplica } from './useCheckEligibilityDeployReplica'
import { AlertError } from '@/components/ui/AlertError'
import { useEnablePhysicalBackupsMutation } from '@/data/database/enable-physical-backups-mutation'
import { useProjectDetailQuery } from '@/data/projects/project-detail-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

type Blocker = { key: EligibilityBlockerKey; title: string; body: ReactNode }

interface ReadReplicaEligibilityWarningsProps {
  eligibility: ReturnType<typeof useCheckEligibilityDeployReplica>
  onRecommendCompute: (size: RecommendedComputeForReadReplicas) => void
}

export const ReadReplicaEligibilityWarnings = ({
  eligibility,
  onRecommendCompute,
}: ReadReplicaEligibilityWarningsProps) => {
  const projectRef = useProjectRef()
  const { data: org } = useSelectedOrganizationQuery()
  const { data: project } = useSelectedProjectQuery()
  const planId = org?.plan?.id
  const isFreePlan = planId === undefined || planId === 'free'

  const [refetchInterval, setRefetchInterval] = useState<number | false>(false)

  const { isLoading, isError, error, refetch, maxNumberOfReplicas } = eligibility

  const { data: projectDetail, isSuccess: isProjectDetailSuccess } = useProjectDetailQuery(
    { ref: projectRef },
    {
      refetchInterval,
      refetchOnWindowFocus: false,
    }
  )

  const { mutate: enablePhysicalBackups, isPending: isEnabling } = useEnablePhysicalBackupsMutation(
    {
      onSuccess: () => {
        toast.success(
          'Physical backups are currently being enabled, please check back in a few minutes!'
        )
        setRefetchInterval(5000)
      },
    }
  )

  useEffect(() => {
    if (!isProjectDetailSuccess) return
    if (projectDetail.is_physical_backups_enabled) {
      setRefetchInterval(false)
    }
  }, [projectDetail?.is_physical_backups_enabled, isProjectDetailSuccess])

  if (isLoading) return <GenericSkeletonLoader className="p-5" />

  if (isError) {
    return (
      <AlertError
        projectRef={projectRef}
        subject="Failed to check read replica eligibility"
        error={error}
        additionalActions={
          <Button variant="default" onClick={() => refetch()}>
            Retry
          </Button>
        }
      />
    )
  }

  const ctx: BlockerContext = {
    orgSlug: org?.slug ?? '_',
    projectRef,
    dbVersion: project?.dbVersion,
    isFreePlan,
    isEnablingBackups: refetchInterval !== false,
    isEnabling,
    maxNumberOfReplicas,
    onRecommendCompute,
    onEnablePhysicalBackups: () => {
      if (projectRef) enablePhysicalBackups({ ref: projectRef })
    },
  }

  const blockers: Blocker[] = getEligibilityBlockers(eligibility).map((key) => {
    const { title, body } = BLOCKER_CONTENT[key]
    return {
      key,
      title: typeof title === 'function' ? title(ctx) : title,
      body: body(ctx),
    }
  })

  if (blockers.length === 0) return null

  if (blockers.length === 1) {
    const [{ title, body }] = blockers
    return (
      <Admonition type="warning" title={title}>
        {body}
      </Admonition>
    )
  }

  return (
    <Admonition type="warning" title="Read replicas can't be deployed yet">
      <div className="flex flex-col gap-y-4">
        {blockers.map(({ key, title, body }) => (
          <div key={key}>
            <p className="text-foreground">{title}</p>
            {body}
          </div>
        ))}
      </div>
    </Admonition>
  )
}
