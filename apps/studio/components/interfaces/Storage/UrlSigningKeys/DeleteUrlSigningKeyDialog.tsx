import { toast } from 'sonner'

import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'
import { useUrlSigningKeyDeleteMutation } from '@/data/storage/url-signing-key-delete-mutation'
import type { UrlSigningKey } from '@/data/storage/url-signing-keys-query'
import { useLatest } from '@/hooks/misc/useLatest'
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
  const selectedKeyRef = useLatest(selectedKey)

  const {
    mutate: deleteKey,
    isPending,
    variables,
  } = useUrlSigningKeyDeleteMutation({
    onSuccess: (_data, deletedKey) => {
      track('storage_url_signing_key_removed')
      toast.success('URL signing key deleted')
      // The dialog can be dismissed while the request is in flight, and the parent may have opened
      // another dialog since. Only close if this one is still showing the key that was deleted.
      if (selectedKeyRef.current?.kid === deletedKey.kid) onClose()
    },
  })

  return (
    <TextConfirmModal
      visible={!!selectedKey}
      loading={isPending && variables?.kid === selectedKey?.kid}
      variant="destructive"
      title="Delete URL signing key"
      confirmString={selectedKey?.kid ?? ''}
      confirmPlaceholder="Type the key ID to confirm"
      confirmLabel="Delete key"
      onCancel={onClose}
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
