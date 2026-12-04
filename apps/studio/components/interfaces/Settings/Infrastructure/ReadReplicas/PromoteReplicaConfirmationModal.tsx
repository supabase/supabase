import { useParams } from 'common'
import { toast } from 'sonner'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { InlineLink } from '@/components/ui/InlineLink'
import { useSetProjectStatus } from '@/data/projects/project-detail-query'
import { useReadReplicaPromoteMutation } from '@/data/read-replicas/replica-promote-mutation'
import type { Database } from '@/data/read-replicas/replicas-query'
import { formatDatabaseID } from '@/data/read-replicas/replicas.utils'
import { PROJECT_STATUS } from '@/lib/constants'

interface PromoteReplicaConfirmationModalProps {
  selectedReplica?: Database
  onSuccess: () => void
  onCancel: () => void
}

export const PromoteReplicaConfirmationModal = ({
  selectedReplica,
  onSuccess,
  onCancel,
}: PromoteReplicaConfirmationModalProps) => {
  const { ref: projectRef } = useParams()
  const formattedId = formatDatabaseID(selectedReplica?.identifier ?? '')
  const { setProjectStatus } = useSetProjectStatus()

  const { mutate: promoteReadReplica, isPending: isPromoting } = useReadReplicaPromoteMutation({
    onSuccess: () => {
      if (projectRef) setProjectStatus({ ref: projectRef, status: PROJECT_STATUS.PROMOTING })
      toast.success(`Promoting read replica (ID: ${formattedId}) to primary`)
      onSuccess()
      onCancel()
    },
    onError: (error) => {
      const isPrivateLinkAssociationError =
        /private\s*link/i.test(error.message) && /association/i.test(error.message)

      toast.error(
        isPrivateLinkAssociationError ? (
          <span>
            Remove the replica{' '}
            <InlineLink href={`/project/${projectRef}/settings/integrations`}>
              PrivateLink connection
            </InlineLink>{' '}
            before promoting this read replica
          </span>
        ) : (
          `Failed to promote read replica: ${error.message}`
        )
      )
    },
  })

  const onConfirmPromote = () => {
    if (!projectRef) return console.error('Project is required')
    if (selectedReplica === undefined) return toast.error('No replica selected')

    promoteReadReplica({ projectRef, identifier: selectedReplica.identifier })
  }

  return (
    <ConfirmationModal
      variant="warning"
      size="medium"
      loading={isPromoting}
      visible={selectedReplica !== undefined}
      title={`Promote read replica to primary database? (ID: ${formattedId})`}
      confirmLabel="Promote to primary"
      confirmLabelLoading="Promoting to primary"
      onCancel={() => onCancel()}
      onConfirm={() => onConfirmPromote()}
      alert={{
        title: 'This action cannot be undone',
        description:
          'Your current primary database is removed once promotion completes, and you cannot switch back to it',
      }}
    >
      <p className="text-sm">Before promoting this replica, consider:</p>
      <ul className="text-sm text-foreground-light py-1 list-disc mx-4 space-y-1">
        <li>Writes to your database pause briefly while your project switches to this replica</li>
        <li>This replica becomes your primary database</li>
        <li>
          Apps connecting directly to this replica's connection string must switch to your project's
          primary connection string
        </li>
        <li>
          Your project's dashboard is unavailable until the promotion completes, which can take a
          few minutes
        </li>
      </ul>
    </ConfirmationModal>
  )
}
