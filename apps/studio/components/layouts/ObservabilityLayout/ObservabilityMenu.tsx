import { useLocation, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { Menu } from 'ui'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'
import { InnerSideBarEmptyPanel } from 'ui-patterns/InnerSideMenu'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import {
  useGenerateCustomReportsMenu,
  useGenerateObservabilityMenu,
} from './ObservabilityMenu.utils'
import { ObservabilityMenuItem } from './ObservabilityMenuItem'
import { CreateReportModal } from '@/components/interfaces/Reports/CreateReportModal'
import { UpdateCustomReportModal } from '@/components/interfaces/Reports/UpdateModal'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { ProductMenu } from '@/components/ui/ProductMenu'
import { ProductMenuShortcuts } from '@/components/ui/ProductMenu/ProductMenuShortcuts'
import { useContentDeleteMutation } from '@/data/content/content-delete-mutation'
import { ContentOfType } from '@/data/content/content-query'
import {
  FGA_PERMISSIONS,
  useAsyncCheckUserContentPermissions,
} from '@/hooks/misc/useCheckPermissionsV2'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { IS_PLATFORM } from '@/lib/constants'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

export const ObservabilityMenu = () => {
  const navigate = useNavigate()
  const updateSearch = useUpdateSearch()
  const pathname = useLocation({ select: (location) => location.pathname })
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const id = useParams({
    strict: false,
    shouldThrow: false,
    select: (params) => params?.id,
  })
  const pageKey = id || pathname.split('/')[4] || 'observability'

  const menuItems = useGenerateObservabilityMenu()
  const { data: customReportItems, isLoading } = useGenerateCustomReportsMenu()

  const { can: canCreateCustomReport } = useAsyncCheckUserContentPermissions(
    FGA_PERMISSIONS.PROJECT.SNIPPETS_WRITE,
    { mode: 'create', type: 'report' }
  )

  const { mutateAsync: deleteReport } = useContentDeleteMutation({
    // Toasts are driven by toast.promise in onConfirmDeleteReport. This no-op keeps the hook
    // from showing its own default error toast, while its optimistic rollback still runs.
    onError: () => {},
  })

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  // `ObservabilityMenu` also mounts via `MobileMenuContent` on non-observability routes where
  // `observabilitySearchSchema` does not run, so `newReport` can arrive as the raw string `'true'`.
  const showNewReportModal = useSearch({
    strict: false,
    select: (search) => {
      const value: unknown = search.newReport
      return value === true || value === 'true'
    },
  })
  const setShowNewReportModal = useCallback(
    (open: boolean) => {
      void updateSearch({ newReport: open ? true : undefined }, { replace: false })
    },
    [updateSearch]
  )
  const [selectedReportToDelete, setSelectedReportToDelete] = useState<ContentOfType<'report'>>()
  const [selectedReportToUpdate, setSelectedReportToUpdate] = useState<ContentOfType<'report'>>()

  const onConfirmDeleteReport = () => {
    if (selectedReportToDelete?.id === undefined) return console.error('Report ID is required')
    const reportId = selectedReportToDelete.id
    const isViewingDeletedReport = id === reportId
    setDeleteModalOpen(false)

    const deletion = deleteReport({ projectRef: ref, ids: [reportId] })
    toast.promise(deletion, {
      loading: 'Deleting report...',
      success: 'Report deleted',
      error: (err) => `Failed to delete report: ${err?.message ?? 'Unknown error'}`,
    })

    // Only navigate away when the open report is the one deleted, and only after it
    // succeeds so a failed delete (which rolls the cache back) doesn't strand the route.
    deletion
      .then(() => {
        if (isViewingDeletedReport)
          void navigate({ to: '/project/$ref/observability', params: { ref } })
      })
      .catch(() => {
        // Error is already surfaced by toast.promise; keep the user on the current route.
      })
  }

  useShortcut(
    SHORTCUT_IDS.OBSERVABILITY_NEW_REPORT,
    () => {
      setShowNewReportModal(true)
    },
    { enabled: IS_PLATFORM && canCreateCustomReport }
  )

  return (
    <div>
      <ProductMenuShortcuts menu={menuItems} />
      {isLoading ? (
        <div className="px-5 my-4 space-y-2">
          <ShimmeringLoader />
          <ShimmeringLoader className="w-3/4" />
          <ShimmeringLoader className="w-1/2" />
        </div>
      ) : (
        <div className="flex flex-col">
          <ProductMenu
            page={pageKey}
            menu={menuItems.map((item) => ({
              ...item,
              items: item.items.map((subItem) => ({ ...subItem, items: [] })),
            }))}
          />

          {IS_PLATFORM && (
            <>
              <div className="h-px w-full bg-border-overlay" />
              <div className="mx-2 my-4">
                <Menu type="pills">
                  <Menu.Group
                    title={
                      <span className="flex w-full items-center justify-between relative h-6">
                        <span className="uppercase font-mono">Custom Reports</span>
                        {customReportItems.length > 0 && (
                          <ButtonTooltip
                            size="tiny"
                            icon={<PlusIcon />}
                            disabled={!canCreateCustomReport}
                            className="flex items-center justify-center h-6 w-6 absolute top-0 -right-1"
                            onClick={() => {
                              setShowNewReportModal(true)
                            }}
                            tooltip={{
                              content: {
                                side: 'bottom',
                                text: !canCreateCustomReport
                                  ? 'You need additional permissions to create custom reports'
                                  : undefined,
                              },
                            }}
                          />
                        )}
                      </span>
                    }
                  />
                  {customReportItems.length > 0 &&
                    customReportItems.map((item) => (
                      <ObservabilityMenuItem
                        key={item.id}
                        item={item}
                        pageKey={pageKey}
                        onSelectEdit={() => {
                          setSelectedReportToUpdate(item.report)
                        }}
                        onSelectDelete={() => {
                          setSelectedReportToDelete(item.report)
                          setDeleteModalOpen(true)
                        }}
                      />
                    ))}
                </Menu>
                {customReportItems.length === 0 ? (
                  <div className="px-2">
                    <InnerSideBarEmptyPanel
                      title="No custom reports yet"
                      description="Create and save custom reports to track your project metrics"
                      actions={
                        <ButtonTooltip
                          icon={<PlusIcon />}
                          disabled={!canCreateCustomReport}
                          onClick={() => {
                            setShowNewReportModal(true)
                          }}
                          tooltip={{
                            content: {
                              side: 'bottom',
                              text: !canCreateCustomReport
                                ? 'You need additional permissions to create custom reports'
                                : undefined,
                            },
                          }}
                        >
                          New custom report
                        </ButtonTooltip>
                      }
                    />
                  </div>
                ) : null}
              </div>
            </>
          )}

          <UpdateCustomReportModal
            onCancel={() => setSelectedReportToUpdate(undefined)}
            selectedReport={selectedReportToUpdate}
            initialValues={{
              name: selectedReportToUpdate?.name || '',
              description: selectedReportToUpdate?.description || '',
            }}
          />

          <ConfirmationModal
            title="Delete custom report"
            confirmLabel="Delete report"
            size="medium"
            loading={false}
            visible={deleteModalOpen}
            onCancel={() => setDeleteModalOpen(false)}
            onConfirm={onConfirmDeleteReport}
          >
            <div className="text-sm text-foreground-light grid gap-4">
              <div className="grid gap-1">
                <p>Are you sure you want to delete '{selectedReportToDelete?.name}'?</p>
              </div>
            </div>
          </ConfirmationModal>

          <CreateReportModal
            visible={showNewReportModal}
            onCancel={() => setShowNewReportModal(false)}
            afterSubmit={() => setShowNewReportModal(false)}
          />
        </div>
      )}
    </div>
  )
}
