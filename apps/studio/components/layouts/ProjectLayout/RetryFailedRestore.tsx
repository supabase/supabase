import { useParams } from 'common'
import dayjs from 'dayjs'
import { useState } from 'react'
import { toast } from 'sonner'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useBackupRestoreMutation } from '@/data/database/backup-restore-mutation'
import { useBackupsQuery, type DatabaseBackup } from '@/data/database/backups-query'
import { useSetProjectStatus } from '@/data/projects/project-detail-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { PROJECT_STATUS } from '@/lib/constants'

const formatBackupDate = (backup: DatabaseBackup) =>
  dayjs.utc(backup.inserted_at).format('DD MMM YYYY HH:mm:ss')

/**
 * Recovering a failed restore only works from a completed physical backup,
 * so anything else is left out of the list. Newest first.
 */
export const getRetryableBackups = (backups: DatabaseBackup[] = []) =>
  backups
    .filter((backup) => backup.isPhysicalBackup && backup.status === 'COMPLETED')
    .sort((a, b) => new Date(b.inserted_at).valueOf() - new Date(a.inserted_at).valueOf())

export const RetryFailedRestore = () => {
  const { ref } = useParams()
  const [selectedBackupId, setSelectedBackupId] = useState<string>()
  const [isConfirming, setIsConfirming] = useState(false)

  const { can: canRestore } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.BACKUPS_WRITE)
  const { setProjectStatus } = useSetProjectStatus()

  const { data, isSuccess, isError, error } = useBackupsQuery({ projectRef: ref })
  const backups = getRetryableBackups(data?.backups)

  // Defaults to the latest backup until the user picks another
  const selectedBackup =
    backups.find((backup) => String(backup.id) === selectedBackupId) ?? backups[0]

  const { mutate: restoreFromBackup, isPending: isRestoring } = useBackupRestoreMutation({
    onSuccess: () => {
      if (!ref) return
      setIsConfirming(false)
      setProjectStatus({ ref, status: PROJECT_STATUS.RESTORING })
      toast.success('Restore started')
    },
    onError: (restoreError) => {
      setIsConfirming(false)
      toast.error(`Failed to retry restore: ${restoreError.message}`)
    },
  })

  const handleConfirm = () => {
    if (!ref) return console.error('Project ref is required')
    if (!selectedBackup) return console.error('Backup is required')
    restoreFromBackup({ ref, backup: selectedBackup })
  }

  if (isError) {
    return (
      <div className="px-8 pb-6">
        <AlertError
          error={error}
          subject="Failed to retrieve backups"
          projectRef={ref}
          hideContactSupport
        />
      </div>
    )
  }

  if (!isSuccess || backups.length === 0 || !selectedBackup) return null

  return (
    <>
      <div className="space-y-3 border-t border-overlay px-8 py-6">
        <div className="space-y-1">
          <p className="text-sm">Retry restore</p>
          <p className="text-sm text-foreground-light">
            Restore your project again from one of its backups.
          </p>
        </div>
        <div className="flex items-center gap-x-2">
          <Select value={String(selectedBackup.id)} onValueChange={setSelectedBackupId}>
            <SelectTrigger aria-label="Backup" className="w-64">
              <SelectValue placeholder="Select a backup" />
            </SelectTrigger>
            <SelectContent>
              {backups.map((backup) => (
                <SelectItem key={backup.id} value={String(backup.id)}>
                  {formatBackupDate(backup)} (UTC)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ButtonTooltip
            variant="primary"
            disabled={!canRestore}
            onClick={() => setIsConfirming(true)}
            tooltip={{
              content: {
                side: 'bottom',
                text: !canRestore
                  ? 'You need additional permissions to restore backups'
                  : undefined,
              },
            }}
          >
            Retry restore
          </ButtonTooltip>
        </div>
      </div>

      <ConfirmationModal
        size="small"
        variant="warning"
        visible={isConfirming}
        title="Retry restore"
        confirmLabel="Retry restore"
        confirmLabelLoading="Starting restore..."
        loading={isRestoring}
        onCancel={() => setIsConfirming(false)}
        onConfirm={handleConfirm}
      >
        <div className="space-y-3">
          <p className="text-sm">
            This restores your database to the backup made on {formatBackupDate(selectedBackup)}{' '}
            (UTC).
          </p>
          <Admonition
            showIcon={false}
            type="warning"
            title="This action cannot be undone"
            description={
              <ul className="list-disc list-inside">
                <li>Your project will be offline during the restore</li>
                <li>Changes made after this backup will be lost</li>
              </ul>
            }
          />
        </div>
      </ConfirmationModal>
    </>
  )
}
