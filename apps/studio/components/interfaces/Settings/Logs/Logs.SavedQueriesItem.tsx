import { useParams } from 'common'
import { SqlEditor } from 'icons'
import { EditIcon, TrashIcon } from 'lucide-react'
import { parseAsString, useQueryStates } from 'nuqs'
import { useState } from 'react'
import { toast } from 'sonner'
import { DropdownMenuItem, DropdownMenuSeparator } from 'ui'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { UpdateSavedQueryModal } from './Logs.UpdateSavedQueryModal'
import { LogsSidebarItem } from './SidebarV2/SidebarItem'
import { useContentDeleteMutation } from '@/data/content/content-delete-mutation'
import { useContentUpsertMutation } from '@/data/content/content-upsert-mutation'
import type { UntrustedLogSqlFragment } from '@/data/logs/safe-analytics-sql'
import { useCanOpenLogsQuery } from '@/hooks/analytics/useOpenLogsQuery'

interface SavedQueriesItemProps {
  item: {
    id: string
    name: string
    description?: string | null
    owner_id: number
    content: {
      unchecked_sql: UntrustedLogSqlFragment
    }
  }
}

export const SavedQueriesItem = ({ item }: SavedQueriesItemProps) => {
  const { ref, queryId } = useParams()
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false)
  const [showUpdateModal, setShowUpdateModal] = useState<boolean>(false)

  const [_, setParams] = useQueryStates({
    queryId: parseAsString.withDefault(''),
    q: parseAsString.withDefault(''),
    s: parseAsString.withDefault(''),
    its: parseAsString.withDefault(''),
    ite: parseAsString.withDefault(''),
  })

  const { mutate: deleteContent } = useContentDeleteMutation({
    onSuccess: (_, vars) => {
      setShowConfirmModal(false)
      if (queryId && vars.ids.includes(queryId)) {
        setParams({ queryId: '', q: '', s: '', its: '', ite: '' })
      }
      toast.success('Successfully deleted query')
    },
    onError: (error) => {
      toast.error(`Failed to delete saved query: ${error.message}`)
    },
  })
  const { mutateAsync: updateContent } = useContentUpsertMutation({
    onSuccess: () => {
      setShowUpdateModal(false)
      toast.success('Successfully updated query')
    },
    onError: (error) => {
      toast.error(`Failed to update query: ${error.message}`)
    },
  })

  const onConfirmDelete = async () => {
    if (!ref || typeof ref !== 'string') return console.error('Invalid project reference')
    deleteContent({ projectRef: ref, ids: [item.id] })
  }

  const onConfirmUpdate = async ({ name, description }: { name: string; description?: string }) => {
    if (!ref || typeof ref !== 'string') return console.error('Invalid project reference')
    await updateContent({
      projectRef: ref,
      payload: {
        ...item,
        name,
        description: description || undefined,
        type: 'log_sql',
        visibility: 'user',
      },
    })
  }

  // Saved logs queries are the SQL editor's logs snippets, and Explorer doesn't list them yet,
  // so they open there even when Explorer is enabled
  const canOpenLogsQuery = useCanOpenLogsQuery()
  const href = canOpenLogsQuery
    ? `/project/${ref}/sql/${encodeURIComponent(item.id)}`
    : `/project/${ref}/logs/explorer?queryId=${encodeURIComponent(item.id)}&q=${encodeURIComponent(item.content.unchecked_sql)}`

  const isActive = queryId === item.id

  return (
    <>
      <LogsSidebarItem
        label={item.name}
        icon={<SqlEditor size="15" />}
        href={href}
        isActive={isActive}
        dropdownItems={
          <>
            <DropdownMenuItem onClick={() => setShowUpdateModal(true)}>
              <EditIcon size={14} className="mr-2" />
              Edit query
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                setShowConfirmModal(true)
              }}
            >
              <TrashIcon size={14} className="mr-2" />
              Delete query
            </DropdownMenuItem>
          </>
        }
      />
      <ConfirmationModal
        variant="destructive"
        visible={showConfirmModal}
        confirmLabel="Delete query"
        title="Confirm to delete saved query"
        onCancel={() => setShowConfirmModal(false)}
        onConfirm={onConfirmDelete}
      >
        <p className="text-sm text-foreground-light">
          Are you sure you want to delete {item.name}?
        </p>
      </ConfirmationModal>
      <UpdateSavedQueryModal
        header="Update saved query"
        visible={showUpdateModal}
        initialValues={{ name: item.name, description: item.description ?? undefined }}
        onCancel={() => {
          setShowUpdateModal(false)
        }}
        onSubmit={onConfirmUpdate}
      />
    </>
  )
}
