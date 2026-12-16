import { LOCAL_STORAGE_KEYS } from 'common'
import { TriangleAlertIcon } from 'lucide-react'
import { DropdownMenuCheckboxItem, DropdownMenuItem } from 'ui'

import { AddToNotebookMenuItems } from './AddToNotebookMenuItems'
import { ExplorerQueryMoreMenu } from './ExplorerQueryMoreMenu'
import { useIsSqlEditorManualSaveEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { SnippetFavoriteLabel } from '@/components/interfaces/SQLEditor/SnippetFavoriteLabel'
import { useToggleSnippetFavorite } from '@/components/interfaces/SQLEditor/useSnippetActions'
import { SqlSaveButton } from '@/components/interfaces/SQLEditor/UtilityPanel/SaveButton'
import SavingIndicator from '@/components/interfaces/SQLEditor/UtilityPanel/SavingIndicator'
import { CHECKBOX_ITEM_CHECK_ON_RIGHT } from '@/components/interfaces/SQLEditor/UtilityPanel/UtilityActions'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { IS_PLATFORM } from '@/lib/constants'

/** The snippet tab's save state and its menu, matching what the SQL Editor offers. */
export const ExplorerSnippetTabActions = ({
  id,
  name,
  sql,
  isFavorite,
  canEdit,
  onPrettify,
}: {
  id: string
  name: string
  sql: string
  isFavorite: boolean
  canEdit: boolean
  onPrettify: () => void
}) => {
  const isManualSaveEnabled = useIsSqlEditorManualSaveEnabled()
  const { toggleFavorite } = useToggleSnippetFavorite()
  const [confirmUnsavedChanges, setConfirmUnsavedChanges] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.SQL_EDITOR_CONFIRM_UNSAVED_CHANGES,
    true
  )

  return (
    <>
      <SavingIndicator id={id} />
      <ExplorerQueryMoreMenu
        onPrettify={onPrettify}
        preferences={
          isManualSaveEnabled && (
            <DropdownMenuCheckboxItem
              className={CHECKBOX_ITEM_CHECK_ON_RIGHT}
              checked={confirmUnsavedChanges}
              onCheckedChange={setConfirmUnsavedChanges}
            >
              <TriangleAlertIcon size={14} className="text-foreground-light" />
              Confirm on discard
            </DropdownMenuCheckboxItem>
          )
        }
        actions={
          IS_PLATFORM && (
            <DropdownMenuItem
              className="gap-x-2"
              onClick={() => toggleFavorite({ id, favorite: !isFavorite })}
            >
              <SnippetFavoriteLabel isFavorite={isFavorite} />
            </DropdownMenuItem>
          )
        }
      >
        <AddToNotebookMenuItems query={{ title: name, sql }} />
      </ExplorerQueryMoreMenu>
      {isManualSaveEnabled && canEdit && <SqlSaveButton id={id} className="ml-1" />}
    </>
  )
}
