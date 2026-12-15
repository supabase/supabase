import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { previewPostgresMajorUpgrade } from './preview'
import type { MajorUpgradeState } from '@/components/interfaces/Settings/General/Infrastructure/ProjectUpgradeAlert'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

export function PreviewPostgresUpgrade({ state }: { state?: MajorUpgradeState }) {
  const disabledReason =
    state === 'blocked'
      ? 'Wait for the current maintenance run to finish before upgrading Postgres.'
      : undefined

  return (
    <Admonition
      type="note"
      layout="responsive"
      description={`Postgres ${previewPostgresMajorUpgrade.to} is now available.`}
      actions={
        <Dialog>
          <DialogTrigger asChild>
            <ButtonTooltip
              size="tiny"
              variant={state === 'preferred' ? 'primary' : 'default'}
              disabled={!!disabledReason}
              tooltip={{ content: { text: disabledReason } }}
            >
              Review upgrade
            </ButtonTooltip>
          </DialogTrigger>
          <DialogContent size="small">
            <DialogHeader>
              <DialogTitle>Review Postgres upgrade</DialogTitle>
              <DialogDescription>
                {disabledReason ??
                  `Preview an upgrade from Postgres ${previewPostgresMajorUpgrade.from} to ${previewPostgresMajorUpgrade.to}.`}
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      }
    />
  )
}
