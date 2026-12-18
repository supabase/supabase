import { toast } from 'sonner'

import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'
import { useUrlSigningKeyDeleteMutation } from '@/data/storage/url-signing-key-delete-mutation'
import type { UrlSigningKey } from '@/data/storage/url-signing-keys-query'
import { useTrack } from '@/lib/telemetry/track'

interface DeleteUrlSigningKeyDialogProps {
  projectRef?: string
  selectedKey?: UrlSigningKey
  onClose: () => void
}

export const DeleteUrlSigningKeyDialog = ({
  projectRef,
  selectedKey,
  onClose,
}: DeleteUrlSigningKeyDialogProps) => {
  const track = useTrack()

  const { mutate: deleteKey, isPending } = useUrlSigningKeyDeleteMutation({
    onSuccess: () => {
      track('storage_url_signing_key_removed')
      toast.success('URL signing key deleted')
      onClose()
    },
  })

  return (
    <TextConfirmModal
      visible={!!selectedKey}
      loading={isPending}
      variant="destructive"
      title="Delete URL signing key"
      confirmString={selectedKey?.kid ?? ''}
      confirmPlaceholder="Type the key ID to confirm"
      confirmLabel="Delete key"
      // Dismissing mid-request would let the success handler below close whichever dialog is open
      // by the time the response arrives.
      onCancel={() => {
        if (!isPending) onClose()
      }}
      onConfirm={() => {
        if (selectedKey) deleteKey({ projectRef, kid: selectedKey.kid })
      }}
      alert={{
        title: 'This action cannot be undone',
        description:
          'The key is permanently deleted and can no longer be moved back to standby. URLs it signed are already rejected because the key is revoked.',
      }}
    />
  )
}
