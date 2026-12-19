import { useHotkey } from '@tanstack/react-hotkeys'
import { useParams } from 'common'
import { parseAsBoolean, useQueryState } from 'nuqs'
import { useCallback, useState } from 'react'
import { Sheet, SheetContent } from 'ui'

import { AddWrapperButton } from './AddWrapperButton'
import { CreateIcebergWrapperSheet } from './CreateIcebergWrapperSheet'
import { CreateWrapperSheet } from './CreateWrapperSheet'
import { WRAPPERS } from './Wrappers.constants'
import { wrapperMetaComparator } from './Wrappers.utils'
import { WrapperTable } from './WrapperTable'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { useFDWsQuery } from '@/data/fdw/fdws-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

export const WrappersTab = () => {
  const { id } = useParams()
  const { data: project } = useSelectedProjectQuery()

  const [isCreating, setIsCreating] = useQueryState(
    'new',
    parseAsBoolean.withDefault(false).withOptions({ clearOnDefault: true })
  )

  const { can: canCreateWrapper } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_WRITE
  )

  useHotkey(appHotkeys['list-page.new-item'], () => setIsCreating(true), {
    enabled: canCreateWrapper,
    meta: { name: 'Add new wrapper' },
  })

  const { data } = useFDWsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  const wrappers = data ?? []
  const wrapperMeta = WRAPPERS.find((w) => w.name === id)
  const createdWrappers = wrapperMeta
    ? wrappers.filter((w) => wrapperMetaComparator(wrapperMeta, w))
    : []

  const [isDirty, setIsDirty] = useState(false)
  const { confirmOnClose, handleOpenChange, modalProps } = useConfirmOnClose({
    checkIsDirty: useCallback(() => isDirty, [isDirty]),
    onClose: useCallback(() => {
      setIsCreating(null)
      setIsDirty(false)
    }, [setIsCreating]),
  })

  const CreateWrapperSheetComponent = !wrapperMeta
    ? null
    : wrapperMeta.customComponent
      ? wrapperMeta.name === 'iceberg_wrapper'
        ? CreateIcebergWrapperSheet
        : null
      : CreateWrapperSheet

  if (!wrapperMeta) {
    return <div>Missing integration.</div>
  }

  return (
    <div className="w-full p-10">
      {createdWrappers.length === 0 ? (
        <div className="w-full h-48 max-w-4xl">
          <div className="border rounded-lg h-full flex flex-col gap-y-2 items-center justify-center">
            <p className="text-sm text-foreground-light">
              No {wrapperMeta.label} wrappers have been installed
            </p>
            <AddWrapperButton />
          </div>
        </div>
      ) : (
        <>
          <WrapperTable />
        </>
      )}

      <Sheet open={!!isCreating && canCreateWrapper} onOpenChange={handleOpenChange}>
        <SheetContent size="lg">
          {wrapperMeta && CreateWrapperSheetComponent && (
            <CreateWrapperSheetComponent
              key={wrapperMeta.name}
              wrapperMeta={wrapperMeta}
              onDirty={setIsDirty}
              onClose={() => {
                setIsCreating(null)
                setIsDirty(false)
              }}
              onCloseWithConfirmation={confirmOnClose}
            />
          )}
        </SheetContent>
      </Sheet>

      <DiscardChangesConfirmationDialog {...modalProps} />
    </div>
  )
}
