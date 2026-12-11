import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { getEnvVarIdsForKeys, resolveEnvSyncKeyName } from './VercelIntegration.utils'
import { useVercelConnectionEnvVarsDeleteMutation } from '@/data/integrations/integrations-vercel-connection-env-vars-delete-mutation'
import { vercelConnectionEnvVarsQueryOptions } from '@/data/integrations/integrations-vercel-connection-env-vars-query'
import type { VercelEnvSyncKey } from '@/data/integrations/integrations.types'
import { getErrorMessage } from '@/lib/get-error-message'
import { pluralize } from '@/lib/helpers'

interface VercelRemovedEnvVarsDialogProps {
  connectionId: string
  removedKeys: readonly VercelEnvSyncKey[]
  /** The prefix the removed variables were synced with. */
  publicEnvVarPrefix: string
  onClose: () => void
}

export const VercelRemovedEnvVarsDialog = ({
  connectionId,
  removedKeys,
  publicEnvVarPrefix,
  onClose,
}: VercelRemovedEnvVarsDialogProps) => {
  const queryClient = useQueryClient()
  const [isDeleting, setIsDeleting] = useState(false)
  const { mutateAsync: deleteEnvVars } = useVercelConnectionEnvVarsDeleteMutation()

  const names = removedKeys.map((key) => resolveEnvSyncKeyName(key, publicEnvVarPrefix))

  async function handleConfirm() {
    setIsDeleting(true)
    try {
      const { env_vars } = await queryClient.fetchQuery(
        vercelConnectionEnvVarsQueryOptions({ connectionId })
      )
      const envVarIds = getEnvVarIdsForKeys(env_vars, removedKeys, publicEnvVarPrefix)

      if (envVarIds.length === 0) {
        toast.success('No matching variables were found in Vercel')
        onClose()
        return
      }

      await deleteEnvVars({ connectionId, envVarIds })

      // A successful response doesn't prove the variables are gone, because the API swallows
      // cleanup failures. Check the list again before reporting success.
      const { env_vars: remaining } = await queryClient.fetchQuery(
        vercelConnectionEnvVarsQueryOptions({ connectionId })
      )
      const remainingCount = remaining.filter((envVar) => envVarIds.includes(envVar.id)).length

      if (remainingCount > 0) {
        toast.warning(
          `${remainingCount} ${pluralize(remainingCount, 'variable')} could not be deleted from Vercel. Delete ${pluralize(remainingCount, 'it', 'them')} in your Vercel project settings.`
        )
      } else {
        toast.success(
          `Deleted ${envVarIds.length} ${pluralize(envVarIds.length, 'variable')} from Vercel`
        )
      }
      onClose()
    } catch (error) {
      toast.error(
        `Failed to delete variables from Vercel: ${getErrorMessage(error, 'Unknown error')}`
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ConfirmationModal
      visible
      variant="destructive"
      size="medium"
      loading={isDeleting}
      title="Delete removed variables from Vercel?"
      description="They stop syncing either way. Keep them if your deployments still use them."
      confirmLabel="Delete variables"
      confirmLabelLoading="Deleting"
      cancelLabel="Keep variables"
      onCancel={onClose}
      onConfirm={handleConfirm}
    >
      <ul className="list-disc pl-4 text-sm text-foreground-light">
        {names.map((name) => (
          <li key={name}>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </ConfirmationModal>
  )
}
