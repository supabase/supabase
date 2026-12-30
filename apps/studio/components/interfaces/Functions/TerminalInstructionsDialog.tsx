import { Dialog, DialogContent, DialogSection, DialogTitle } from 'ui'

import { TerminalInstructions } from './TerminalInstructions'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

const { useQueryState } = createQueryHooks('/project/$ref/functions/')

export const TerminalInstructionsDialog = () => {
  const [createMethod, setCreateMethod] = useQueryState('create')
  const isOpen = createMethod === 'cli'

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && void setCreateMethod(null)}>
      <DialogContent size="large">
        <DialogTitle className="sr-only">Create your first Edge Function via the CLI</DialogTitle>
        <DialogSection padding="small">
          <TerminalInstructions closable={false} />
        </DialogSection>
      </DialogContent>
    </Dialog>
  )
}
