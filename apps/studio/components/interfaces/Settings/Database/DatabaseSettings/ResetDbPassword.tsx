import { Card, CardContent } from 'ui'

import { ResetDbPasswordDialog } from './ResetDbPasswordDialog'

export const ResetDbPassword = ({ disabled = false }) => {
  return (
    <Card id="database-password">
      <CardContent className="flex flex-row items-center gap-x-2 justify-between">
        <div className="space-y-0.5">
          <h3 className="font-sans text-sm text-foreground">Password access</h3>
          <p className="text-sm text-foreground-lighter text-balance">
            The database password isn’t viewable after creation. Resetting it will break any
            existing connections.
          </p>
        </div>
        <ResetDbPasswordDialog disabled={disabled} />
      </CardContent>
    </Card>
  )
}
