import { LifeBuoyIcon, ShieldCheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, CardContent } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { RetryFailedRestore } from '@/components/layouts/ProjectLayout/RetryFailedRestore'

interface RestoreFailedRecoveryProps {
  contactSupportButton: ReactNode
  downloadButton: ReactNode
  moreActionsMenu: ReactNode
}

export const RestoreFailedRecovery = ({
  contactSupportButton,
  downloadButton,
  moreActionsMenu,
}: RestoreFailedRecoveryProps) => {
  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col justify-center gap-y-4 px-6">
      <Admonition
        type="destructive"
        title="Restore failed. Your data is safe."
        description="Your project is offline because the last restore didn't finish. Your existing backups weren't touched. Pick one of the options below to get back online."
        className="mb-0"
      />

      {/* RetryFailedRestore renders nothing without a usable backup, so the support card then takes the full row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:[&>*:only-child]:col-span-2">
        <Card className="h-full">
          <CardContent className="flex h-full flex-col gap-y-4 py-6">
            <div className="space-y-1">
              <div className="flex items-center gap-x-2">
                <LifeBuoyIcon size={16} className="text-foreground-light" />
                <p className="text-sm">Talk to support</p>
              </div>
              <p className="text-sm text-foreground-light">
                Support can look at what went wrong and restore the project for you.
              </p>
            </div>
            <div className="mt-auto">{contactSupportButton}</div>
          </CardContent>
        </Card>

        <RetryFailedRestore />
      </div>

      <Card>
        <CardContent className="flex items-center justify-between gap-x-4 py-4">
          <div className="flex items-center gap-x-3">
            <ShieldCheckIcon size={16} className="shrink-0 text-foreground-light" />
            <p className="text-sm text-foreground-light">
              Want a copy of your data before doing anything? Download your latest backup.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-x-2">
            {downloadButton}
            {moreActionsMenu}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
