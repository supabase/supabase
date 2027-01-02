import { KeyRoundIcon } from 'lucide-react'
import { useState } from 'react'
import { Button, CardContent } from 'ui'

import { AddPasswordModal } from '../AddPasswordModal'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

const { useQueryState } = createQueryHooks('/_app/account/security')

/**
 * Offers a user without an email identity (OAuth-only account) a way to create one by setting a
 * password.
 *
 * Auth creates the email identity for the user's current email when the password is
 * saved.
 */
export const AddPasswordRow = ({
  email,
  isPrimary = false,
}: {
  email: string
  isPrimary?: boolean
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [securityAction, setSecurityAction] = useQueryState('securityAction')
  const isOpen = isDialogOpen || securityAction === 'set-password'
  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open)
    if (!open && securityAction === 'set-password') void setSecurityAction(null)
  }

  return (
    <>
      <CardContent
        role="group"
        aria-label="Password"
        className="flex flex-col items-start gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 gap-x-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-selection">
            <KeyRoundIcon size={18} strokeWidth={2} className="text-foreground-lighter" />
          </div>
          <div className="min-w-0">
            <p className="text-sm">Password</p>
            <p className="text-sm text-foreground-lighter [overflow-wrap:anywhere]">
              Add a password to sign in with {email}
            </p>
          </div>
        </div>
        <Button
          variant={isPrimary ? 'primary' : 'default'}
          aria-label="Add password"
          onClick={() => handleOpenChange(true)}
        >
          Add
        </Button>
      </CardContent>

      {isOpen && <AddPasswordModal email={email} onClose={() => handleOpenChange(false)} />}
    </>
  )
}
