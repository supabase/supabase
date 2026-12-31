import { Link } from '@tanstack/react-router'
import { CalendarIcon } from 'lucide-react'
import { Card, CardContent, CardFooter } from 'ui'

import { getPITRRetentionDuration } from './PITR.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useProjectAddonsQuery } from '@/data/subscriptions/project-addons-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'

export const PITRNotice = () => {
  const projectRef = useProjectRef()
  const { data: addonsResponse } = useProjectAddonsQuery({ projectRef })
  const retentionPeriod = getPITRRetentionDuration(addonsResponse?.selected_addons ?? [])

  const { can: canUpdateSubscription } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.INFRA_ADDONS_WRITE
  )

  return (
    <Card>
      <CardContent className="flex gap-x-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-sm bg-border-strong">
          <CalendarIcon strokeWidth={2} />
        </div>
        <div className="flex flex-col gap-y-2">
          <p className="text-sm">Recovery retention period</p>
          <p className="text-sm text-foreground-light">
            Database changes are logged every <span className="text-foreground">2 minutes</span>,
            with a total recovery period of up to{' '}
            <span className="text-primary">{retentionPeriod} days</span>.
          </p>
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <span className="text-sm text-foreground-light">
          You can also increase your recovery retention period updating your PITR add-on
        </span>
        <ButtonTooltip
          asChild
          disabled={!canUpdateSubscription}
          tooltip={{
            content: {
              side: 'bottom',
              text: !canUpdateSubscription
                ? 'You need additional permissions to amend subscriptions'
                : undefined,
            },
          }}
        >
          <Link
            to="/project/$ref/settings/addons"
            params={{ ref: projectRef ?? '_' }}
            search={{ panel: 'pitr' }}
          >
            Increase retention period
          </Link>
        </ButtonTooltip>
      </CardFooter>
    </Card>
  )
}
