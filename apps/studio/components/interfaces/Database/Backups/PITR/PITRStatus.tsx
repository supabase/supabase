import dayjs from 'dayjs'
import { AlertCircleIcon } from 'lucide-react'
import { Card, CardContent, CardFooter } from 'ui'

import { TimezoneSelection } from './TimezoneSelection'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useBackupsQuery } from '@/data/database/backups-query'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import type { Timezone } from '@/lib/constants/timezones'

interface PITRStatusProps {
  selectedTimezone: Timezone
  onUpdateTimezone: (timezone: Timezone) => void
  onSetConfiguration: () => void
}

export const PITRStatus = ({
  selectedTimezone,
  onUpdateTimezone,
  onSetConfiguration,
}: PITRStatusProps) => {
  const ref = useProjectRef()
  const { data: backups } = useBackupsQuery({ projectRef: ref })
  const { data: databases } = useReadReplicasQuery({ projectRef: ref })

  const hasReadReplicas = (databases ?? []).length > 1

  const { earliestPhysicalBackupDateUnix, latestPhysicalBackupDateUnix } =
    backups?.physicalBackupData ?? {}

  const earliestAvailableBackup = dayjs
    .unix(earliestPhysicalBackupDateUnix ?? 0)
    .tz(selectedTimezone?.utc[0])
    .format('DD MMM YYYY, HH:mm:ss')

  const latestAvailableBackup = dayjs
    .unix(latestPhysicalBackupDateUnix ?? 0)
    .tz(selectedTimezone?.utc[0])
    .format('DD MMM YYYY, HH:mm:ss')

  const { can: canTriggerPhysicalBackup } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.BACKUPS_WRITE
  )

  return (
    <Card>
      <CardContent className="flex flex-col gap-y-6">
        <div className="w-[350px]">
          <TimezoneSelection
            selectedTimezone={selectedTimezone}
            date={dayjs.unix(latestPhysicalBackupDateUnix ?? 0)}
            onSelectTimezone={onUpdateTimezone}
          />
        </div>
        <div className="flex items-center gap-x-20">
          <div className="flex flex-col gap-y-2">
            <p className="text-sm text-foreground-light">Database restore available from</p>
            <p className="text-2xl">{earliestAvailableBackup}</p>
          </div>
          <div className="flex flex-col gap-y-2">
            <p className="text-sm text-foreground-light">Latest restore available at</p>
            <p className="text-2xl">{latestAvailableBackup}</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <div className="flex items-center gap-x-4">
          <AlertCircleIcon className="text-foreground-light" size={18} strokeWidth={1.5} />
          <span className="text-foreground-light text-sm">
            You'll be able to pick the right date and time when you begin
          </span>
        </div>
        <ButtonTooltip
          variant="primary"
          disabled={hasReadReplicas || !canTriggerPhysicalBackup}
          onClick={() => onSetConfiguration()}
          tooltip={{
            content: {
              side: 'left',
              text: hasReadReplicas
                ? 'You will need to remove all read replicas first to trigger a PITR recovery'
                : !canTriggerPhysicalBackup
                  ? 'You need additional permissions to trigger a PITR recovery'
                  : undefined,
            },
          }}
        >
          Start a restore
        </ButtonTooltip>
      </CardFooter>
    </Card>
  )
}
