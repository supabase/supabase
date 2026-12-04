import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Database } from 'icons'
import { Loader2Icon, TrashIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AWS_REGIONS } from 'shared-data'
import {
  Badge,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from 'ui'
import { PageBreadcrumbs } from 'ui-patterns/PageBreadcrumbs'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderDescription,
  PageHeaderIcon,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { DropReplicaConfirmationModal } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/DropReplicaConfirmationModal'
import { PromoteReplicaConfirmationModal } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/PromoteReplicaConfirmationModal'
import { ReadReplicaDetails } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/ReadReplicaDetails'
import { REPLICA_STATUS } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/ReadReplicas.constants'
import {
  getIsInTransition,
  getStatusLabel,
} from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/ReadReplicas.utils'
import { RestartReplicaConfirmationModal } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/RestartReplicaConfirmationModal'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import CopyButton from '@/components/ui/CopyButton'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import {
  ReplicaInitializationStatus,
  useReadReplicasStatusesQuery,
} from '@/data/read-replicas/replicas-status-query'

export const Route = createFileRoute('/project/$ref/settings/infrastructure/replica/$replicaId')({
  component: InfrastructureReadReplicaPage,
  staticData: { settingsLayoutTitle: 'Infrastructure' },
})

const STATUS_BADGE_VARIANT: Record<string, 'success' | 'destructive' | 'default'> = {
  Healthy: 'success',
  Failed: 'destructive',
}

function InfrastructureReadReplicaPage() {
  const navigate = useNavigate()
  const { ref, replicaId } = Route.useParams()

  const [showConfirmRestart, setShowConfirmRestart] = useState(false)
  const [showConfirmPromote, setShowConfirmPromote] = useState(false)
  const [showConfirmDrop, setShowConfirmDrop] = useState(false)
  const [statusRefetchInterval, setStatusRefetchInterval] = useState<number | false>(5000)

  const {
    data: databases = [],
    isPending: isLoadingDatabases,
    isSuccess: isSuccessDatabases,
  } = useReadReplicasQuery({ projectRef: ref })
  const replica = databases.find((x) => x.identifier === replicaId)
  const { identifier, region, status: baseStatus } = replica ?? {}

  const { data: statuses = [], isSuccess: isSuccessReplicasStatuses } =
    useReadReplicasStatusesQuery({ projectRef: ref }, { refetchInterval: statusRefetchInterval })
  const replicaStatus = statuses.find((x) => x.identifier === identifier)
  const status = replicaStatus?.status ?? baseStatus
  const initStatus = replicaStatus?.replicaInitializationStatus?.status

  const primaryDatabase = databases.find((x) => x.identifier === ref)
  const isDifferentRegion = !!primaryDatabase && primaryDatabase.region !== region

  // ButtonTooltip shows its tooltip whenever text is set, so only set it when promote is blocked.
  let promoteDisabledReason: string | undefined
  if (status !== 'ACTIVE_HEALTHY') {
    promoteDisabledReason =
      'Only healthy replicas can be promoted. Wait until this replica is healthy and try again.'
  } else if (isDifferentRegion) {
    promoteDisabledReason =
      'Only replicas in the same region as your primary database can be promoted'
  }

  const regionLabel = Object.values(AWS_REGIONS).find((x) => x.code === region)?.displayName
  const statusLabel = useMemo(() => getStatusLabel({ initStatus, status }), [initStatus, status])
  const isInTransition = useMemo(
    () => getIsInTransition({ initStatus, status }),
    [initStatus, status]
  )

  useEffect(() => {
    if (!isSuccessReplicasStatuses) return

    const fixedStatuses = [
      REPLICA_STATUS.ACTIVE_HEALTHY,
      REPLICA_STATUS.ACTIVE_UNHEALTHY,
      REPLICA_STATUS.INIT_READ_REPLICA_FAILED,
    ]
    const replicasInTransition = statuses.filter((db) => {
      const { status: init } = db.replicaInitializationStatus || {}
      return !fixedStatuses.includes(db.status) || init === ReplicaInitializationStatus.InProgress
    })
    const hasTransientStatus = replicasInTransition.length > 0

    if (!hasTransientStatus && statuses.length === databases.length) {
      setStatusRefetchInterval(false)
    }
  }, [databases.length, isSuccessReplicasStatuses, statuses])

  return (
    <>
      <PageBreadcrumbs>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/project/$ref/settings/infrastructure" params={{ ref }}>
                Infrastructure
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              {regionLabel ? `Read Replica - ${regionLabel}` : 'Read Replica'}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </PageBreadcrumbs>
      <PageHeader className="pt-7">
        <PageHeaderMeta>
          <PageHeaderIcon>
            <div className="shrink-0 w-10 h-10 relative bg-surface-100 border rounded-md flex items-center justify-center">
              <Database size={20} className="text-foreground-light" />
            </div>
          </PageHeaderIcon>
          <PageHeaderSummary>
            <PageHeaderTitle>
              <span className="flex items-center gap-x-3">
                <span>Read Replica</span>
                {isSuccessDatabases && (
                  <>
                    <Badge variant={STATUS_BADGE_VARIANT[statusLabel] ?? 'default'}>
                      {statusLabel}
                    </Badge>
                    {isInTransition && <Loader2Icon size={14} className="animate-spin" />}
                  </>
                )}
              </span>
            </PageHeaderTitle>
            {isLoadingDatabases && <ShimmeringLoader className="py-2.75" />}
            {!isLoadingDatabases && (
              <div className="flex items-center gap-x-2">
                <PageHeaderDescription>ID: {identifier}</PageHeaderDescription>
                <CopyButton iconOnly variant="default" text={identifier ?? ''} />
              </div>
            )}
          </PageHeaderSummary>
          <PageHeaderAside>
            <ButtonTooltip
              className="w-7"
              icon={<TrashIcon />}
              disabled={!replica}
              tooltip={{
                content: { side: 'bottom', text: 'Drop replica' },
              }}
              onClick={() => setShowConfirmDrop(true)}
            />
            <Button asChild>
              <Link
                to="/project/$ref/logs/postgres-logs"
                params={{ ref }}
                search={!!identifier ? { db: identifier } : {}}
              >
                View logs
              </Link>
            </Button>
            <Button
              disabled={status !== 'ACTIVE_HEALTHY'}
              onClick={() => setShowConfirmRestart(true)}
            >
              Restart replica
            </Button>
            <ButtonTooltip
              disabled={promoteDisabledReason !== undefined}
              onClick={() => setShowConfirmPromote(true)}
              tooltip={{ content: { side: 'bottom', text: promoteDisabledReason } }}
            >
              Promote to primary
            </ButtonTooltip>
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <ReadReplicaDetails />

      <DropReplicaConfirmationModal
        selectedReplica={showConfirmDrop ? replica : undefined}
        onSuccess={() =>
          void navigate({ to: '/project/$ref/settings/infrastructure', params: { ref } })
        }
        onCancel={() => setShowConfirmDrop(false)}
      />

      <PromoteReplicaConfirmationModal
        selectedReplica={showConfirmPromote ? replica : undefined}
        // This replica's page stops existing once it becomes the primary
        onSuccess={() =>
          void navigate({ to: '/project/$ref/settings/infrastructure', params: { ref } })
        }
        onCancel={() => setShowConfirmPromote(false)}
      />

      <RestartReplicaConfirmationModal
        selectedReplica={showConfirmRestart ? replica : undefined}
        onSuccess={() => setStatusRefetchInterval(5000)}
        onCancel={() => setShowConfirmRestart(false)}
      />
    </>
  )
}
