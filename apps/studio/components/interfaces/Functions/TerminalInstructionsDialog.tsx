import { getRouteApi } from '@tanstack/react-router'
import { Dialog, DialogContent, DialogSection, DialogTitle } from 'ui'

import { TerminalInstructions } from './TerminalInstructions'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const functionsIndexRouteApi = getRouteApi('/project/$ref/functions/')

export const TerminalInstructionsDialog = () => {
  const updateSearch = useUpdateSearch('/project/$ref/functions/')
  const isOpen = functionsIndexRouteApi.useSearch({ select: (s) => s.create === 'cli' })

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && void updateSearch({ create: undefined })}
    >
      <DialogContent size="large">
        <DialogTitle className="sr-only">Create your first Edge Function via the CLI</DialogTitle>
        <DialogSection padding="small">
          <TerminalInstructions closable={false} />
        </DialogSection>
      </DialogContent>
    </Dialog>
  )
}
