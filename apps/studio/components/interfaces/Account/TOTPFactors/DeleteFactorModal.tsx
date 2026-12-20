import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from 'ui'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { useRecoveryCodesGate } from './useRecoveryCodesGate'
import { IdentityVerification } from '@/components/interfaces/Account/IdentityVerification'
import { AlertError } from '@/components/ui/AlertError'
import { organizationKeys } from '@/data/organizations/keys'
import { useMfaListFactorsQuery } from '@/data/profile/mfa-list-factors-query'
import { useMfaUnenrollMutation } from '@/data/profile/mfa-unenroll-mutation'
import { useLastVisitedOrganization } from '@/hooks/misc/useLastVisitedOrganization'

interface DeleteFactorModalProps {
  visible: boolean
  factorId: string | null
  onCheckingIdentity?: (isChecking: boolean) => void
  onClose: () => void
}

export const DeleteFactorModal = ({
  visible,
  factorId,
  onCheckingIdentity,
  onClose,
}: DeleteFactorModalProps) => {
  const { canUseRecoveryCodes } = useRecoveryCodesGate({ enabled: visible })

  if (!visible) return null

  return (
    <IdentityVerification
      factorToAvoidId={factorId ?? undefined}
      onCancel={onClose}
      onCheckingChange={onCheckingIdentity}
      canUseRecoveryCodes={canUseRecoveryCodes}
      returnTo={`/account/security?removeAuthenticator=${encodeURIComponent(factorId ?? '')}`}
    >
      <RemoveAuthenticatorConfirmation factorId={factorId} onClose={onClose} />
    </IdentityVerification>
  )
}

const RemoveAuthenticatorConfirmation = ({
  factorId,
  onClose,
}: Pick<DeleteFactorModalProps, 'factorId' | 'onClose'>) => {
  const queryClient = useQueryClient()
  const { data: factors } = useMfaListFactorsQuery()
  const recoveryCodes = useRecoveryCodesGate()
  const { canRemoveFactor, hasRecoveryCodes } = recoveryCodes
  const verifiedFactorCount = (factors?.all ?? []).filter(
    (factor) => factor.status === 'verified' && factor.factor_type !== 'recovery_code'
  ).length
  const lastFactorToBeDeleted = verifiedFactorCount === 1
  const [error, setError] = useState<{ message: string } | null>(null)
  const handleClose = () => {
    setError(null)
    onClose()
  }

  const { lastVisitedOrganization } = useLastVisitedOrganization()

  const unenrollMFAMutation = useMfaUnenrollMutation({
    onError: setError,
    onSuccess: async () => {
      if (lastVisitedOrganization) {
        await queryClient.invalidateQueries({
          queryKey: organizationKeys.members(lastVisitedOrganization),
        })
      }
      toast.success('MFA method removed')
      handleClose()
    },
  })

  const loading = unenrollMFAMutation.isPending

  const lastAuthenticatorDescription = hasRecoveryCodes
    ? 'Removing your last MFA method disables MFA and removes your recovery codes.'
    : 'Removing your last MFA method disables MFA.'

  return (
    <ConfirmationModal
      visible
      size="medium"
      variant="destructive"
      title="Remove MFA method"
      confirmLabel="Remove"
      confirmLabelLoading="Removing"
      loading={loading}
      onCancel={handleClose}
      disabled={!factorId || !canRemoveFactor}
      onConfirm={() => {
        if (!factorId || loading || !canRemoveFactor) return
        setError(null)
        unenrollMFAMutation.mutate({ factorId })
      }}
      alert={{
        title: lastFactorToBeDeleted
          ? 'Multi-factor authentication will be disabled'
          : 'This action cannot be undone',
        description: lastFactorToBeDeleted
          ? lastAuthenticatorDescription
          : 'You can no longer use this MFA method to sign in.',
      }}
    >
      <p className="text-sm">Before removing this MFA method, consider:</p>
      <ul className="text-sm text-foreground-light py-1 list-disc mx-4 space-y-1">
        {lastFactorToBeDeleted ? (
          <>
            <li>Set up another authenticator app on a different device first</li>
            <li>Check that you no longer need MFA</li>
            <li>
              You will lose access to any organization that enforces multi-factor authentication
            </li>
            {hasRecoveryCodes && <li>Your recovery codes will be removed too</li>}
          </>
        ) : (
          <>
            <li>Your other MFA method is still available to use</li>
            <li>Set up another authenticator app on a different device as a backup</li>
          </>
        )}
      </ul>
      {!canRemoveFactor && recoveryCodes.error && (
        <AlertError
          className="mt-4"
          subject="Failed to load recovery codes"
          error={recoveryCodes.error}
          showInstructions={false}
          additionalActions={
            <Button loading={recoveryCodes.isFetching} onClick={() => void recoveryCodes.refetch()}>
              Retry
            </Button>
          }
        />
      )}
      {error && (
        <AlertError
          className="mt-4"
          subject="Unable to remove MFA method"
          error={error}
          showInstructions={false}
        />
      )}
    </ConfirmationModal>
  )
}
