import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { Database as DatabaseIcon } from 'icons'
import {
  ArrowUpIcon,
  Loader2Icon,
  MinusIcon,
  MoreVerticalIcon,
  RotateCcwIcon,
  TrashIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { AWS_REGIONS } from 'shared-data'
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { DropReplicaConfirmationModal } from './DropReplicaConfirmationModal'
import { PromoteReplicaConfirmationModal } from './PromoteReplicaConfirmationModal'
import { REPLICA_STATUS } from './ReadReplicas.constants'
import { getIsInTransition, getStatusLabel } from './ReadReplicas.utils'
import { RestartReplicaConfirmationModal } from './RestartReplicaConfirmationModal'
import { getReadReplicaPath } from '@/components/interfaces/Settings/Infrastructure/Infrastructure.utils'
import { DropdownMenuItemTooltip } from '@/components/ui/DropdownMenuItemTooltip'
import { useReplicationLagQuery } from '@/data/read-replicas/replica-lag-query'
import { type Database, usePrimaryDatabase } from '@/data/read-replicas/replicas-query'
import { formatDatabaseID } from '@/data/read-replicas/replicas.utils'

interface ReadReplicaRow {
  replica: Database
  onUpdateReplica: () => void
}

export const ReadReplicaRow = ({ replica, onUpdateReplica }: ReadReplicaRow) => {
  const { ref } = useParams()
  const { identifier, region, status } = replica
  const formattedId = formatDatabaseID(identifier ?? '')
  const { database: primaryDatabase } = usePrimaryDatabase({ projectRef: ref })
  const isDifferentRegion = !!primaryDatabase && primaryDatabase.region !== region

  const {
    data: lagDuration,
    isPending: isLoadingLag,
    isError: isErrorLag,
  } = useReplicationLagQuery(
    {
      id: identifier,
      projectRef: ref,
      connectionString: replica.connectionString,
    },
    { enabled: status === REPLICA_STATUS.ACTIVE_HEALTHY }
  )

  const [showConfirmRestart, setShowConfirmRestart] = useState(false)
  const [showConfirmPromote, setShowConfirmPromote] = useState(false)
  const [showConfirmDrop, setShowConfirmDrop] = useState(false)

  const regionMeta = Object.values(AWS_REGIONS).find((x) => x.code === region)

  const isInTransition = useMemo(() => getIsInTransition({ status }), [status])
  const statusLabel = useMemo(() => getStatusLabel({ status }), [status])

  return (
    <>
      <TableRow>
        <TableCell>
          <DatabaseIcon size={18} className="text-foreground-light" />
        </TableCell>

        <TableCell>
          <div>
            <p>Read Replica (ID: {formattedId})</p>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-foreground-lighter w-fit">{regionMeta?.displayName}</p>
              </TooltipTrigger>
              <TooltipContent side="right">{regionMeta?.code}</TooltipContent>
            </Tooltip>
          </div>
        </TableCell>

        <TableCell>
          <div className="flex items-center gap-x-2">
            <Badge
              variant={
                statusLabel === 'Healthy'
                  ? 'success'
                  : statusLabel === 'Failed'
                    ? 'destructive'
                    : 'default'
              }
            >
              {statusLabel}
            </Badge>
            {isInTransition && <Loader2Icon className="animate-spin w-3 h-3" />}
          </div>
        </TableCell>

        <TableCell>
          {isErrorLag || status !== REPLICA_STATUS.ACTIVE_HEALTHY ? (
            <MinusIcon size={18} className="text-foreground-lighter" />
          ) : isLoadingLag ? (
            <ShimmeringLoader />
          ) : (
            <p>{lagDuration}s</p>
          )}
        </TableCell>

        <TableCell>
          <div className="flex items-center justify-end gap-x-2">
            <Button asChild className="relative" disabled={status === 'GOING_DOWN'}>
              <Link to={getReadReplicaPath(ref, replica.identifier)}>View replica</Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button icon={<MoreVerticalIcon />} className="w-7" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem
                  className="gap-x-2"
                  disabled={status !== 'ACTIVE_HEALTHY'}
                  onClick={() => setShowConfirmRestart(true)}
                >
                  <RotateCcwIcon size={14} />
                  <span>Restart replica</span>
                </DropdownMenuItem>
                <DropdownMenuItemTooltip
                  className="gap-x-2"
                  disabled={status !== 'ACTIVE_HEALTHY' || isDifferentRegion}
                  onClick={() => setShowConfirmPromote(true)}
                  tooltip={{
                    content: {
                      side: 'left',
                      text:
                        status !== 'ACTIVE_HEALTHY'
                          ? 'Only healthy replicas can be promoted. Wait until this replica is healthy and try again.'
                          : 'Only replicas in the same region as your primary database can be promoted',
                    },
                  }}
                >
                  <ArrowUpIcon size={14} />
                  <span>Promote to primary</span>
                </DropdownMenuItemTooltip>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-x-2"
                  disabled={status === 'GOING_DOWN'}
                  onClick={() => setShowConfirmDrop(true)}
                >
                  <TrashIcon size={14} />
                  <span>Drop replica</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </TableCell>
      </TableRow>

      <DropReplicaConfirmationModal
        selectedReplica={showConfirmDrop ? replica : undefined}
        onSuccess={() => onUpdateReplica()}
        onCancel={() => setShowConfirmDrop(false)}
      />

      <PromoteReplicaConfirmationModal
        selectedReplica={showConfirmPromote ? replica : undefined}
        onSuccess={() => onUpdateReplica()}
        onCancel={() => setShowConfirmPromote(false)}
      />

      <RestartReplicaConfirmationModal
        selectedReplica={showConfirmRestart ? replica : undefined}
        onSuccess={() => onUpdateReplica()}
        onCancel={() => setShowConfirmRestart(false)}
      />
    </>
  )
}
