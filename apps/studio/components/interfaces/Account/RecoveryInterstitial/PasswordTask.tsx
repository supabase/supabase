import { useState } from 'react'
import { Button } from 'ui'

import { AddPasswordModal } from '../Preferences/AddPasswordModal'
import { RecoveryTaskRow } from './RecoveryTaskRow'

export const PasswordTask = ({
  email,
  isComplete,
  onStart,
  onComplete,
}: {
  email: string
  isComplete: boolean
  onStart: () => void
  onComplete: () => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <RecoveryTaskRow
        title={isComplete ? 'Password added' : 'Only one way to sign in'}
        description={
          isComplete
            ? 'You can now sign in with your email and password.'
            : 'Use your email and password as a backup way to sign in.'
        }
        isComplete={isComplete}
      >
        {!isComplete && (
          <Button
            variant="default"
            size="tiny"
            onClick={() => {
              onStart()
              setIsOpen(true)
            }}
          >
            Add password
          </Button>
        )}
      </RecoveryTaskRow>
      {isOpen && (
        <AddPasswordModal email={email} onClose={() => setIsOpen(false)} onComplete={onComplete} />
      )}
    </>
  )
}
