import { useParams } from 'common'
import dayjs from 'dayjs'
import { RotateCcwIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'

import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'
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
export const getRetryableBackups = (backups: readonly DatabaseBackup[] = []) =>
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
      <AlertError
        error={error}
        subject="Failed to retrieve backups"
        projectRef={ref}
        hideContactSupport
      />
    )
  }

  if (!isSuccess || backups.length === 0 || !selectedBackup) return null

  return (
    <>
      <Card className="h-full">
        <CardContent className="flex h-full flex-col gap-y-4 py-6">
          <div className="space-y-1">
            <div className="flex items-center gap-x-2">
              <RotateCcwIcon size={16} className="text-foreground-light" />
              <p className="text-sm">Retry it yourself</p>
            </div>
            <p className="text-sm text-foreground-light">
              Restore again from a backup. Changes made after it will be lost.
            </p>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <Select value={String(selectedBackup.id)} onValueChange={setSelectedBackupId}>
              <SelectTrigger aria-label="Backup" size="tiny" className="w-64">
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
              variant="warning"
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
        </CardContent>
      </Card>

      <TextConfirmModal
        size="small"
        variant="warning"
        visible={isConfirming}
        title="Retry restore"
        confirmLabel="Retry restore"
        confirmPlaceholder={ref ?? ''}
        confirmString={ref ?? ''}
        loading={isRestoring}
        onCancel={() => setIsConfirming(false)}
        onConfirm={handleConfirm}
        alert={{
          title: 'This cannot be undone',
          description:
            'Anything written to your database after this backup will be permanently lost.',
        }}
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-foreground-light">Restoring to</dt>
          <dd>{formatBackupDate(selectedBackup)} (UTC)</dd>
          <dt className="text-foreground-light">Lost</dt>
          <dd>Everything changed after this backup</dd>
          <dt className="text-foreground-light">Downtime</dt>
          <dd>Project stays offline until the restore finishes</dd>
        </dl>
      </TextConfirmModal>
    </>
  )
}
