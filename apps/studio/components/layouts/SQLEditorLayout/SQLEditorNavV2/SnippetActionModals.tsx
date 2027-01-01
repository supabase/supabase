import { ShareSnippetModal } from './ShareSnippetModal'
import { UnshareSnippetModal } from './UnshareSnippetModal'
import { DownloadSnippetModal } from '@/components/interfaces/SQLEditor/DownloadSnippetModal'
import { RenameQueryModal } from '@/components/interfaces/SQLEditor/RenameQueryModal'
import { type Snippet } from '@/data/content/sql-folders-query'

export type SnippetAction = {
  type: 'rename' | 'share' | 'unshare' | 'export'
  snippet: Snippet
}

/** The dialogs behind a snippet's rename, share, unshare and export actions. */
export const SnippetActionModals = ({
  action,
  onClose,
  onShareSuccess,
  onUnshareSuccess,
}: {
  action: SnippetAction | undefined
  onClose: () => void
  onShareSuccess?: () => void
  onUnshareSuccess?: () => void
}) => (
  <>
    <RenameQueryModal
      snippet={action?.type === 'rename' ? action.snippet : undefined}
      visible={action?.type === 'rename'}
      onCancel={onClose}
      onComplete={onClose}
    />
    <ShareSnippetModal
      snippet={action?.type === 'share' ? action.snippet : undefined}
      onClose={onClose}
      onSuccess={onShareSuccess}
    />
    <UnshareSnippetModal
      snippet={action?.type === 'unshare' ? action.snippet : undefined}
      onClose={onClose}
      onSuccess={onUnshareSuccess}
    />
    <DownloadSnippetModal
      id={action?.type === 'export' ? action.snippet.id : ''}
      open={action?.type === 'export'}
      onOpenChange={onClose}
    />
  </>
)
