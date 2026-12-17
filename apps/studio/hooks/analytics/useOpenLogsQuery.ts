import { useNavigate } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'
import { useCallback, useMemo } from 'react'
import { toast } from 'sonner'

import { useIsExplorerEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { useCreateQuery } from '@/components/interfaces/Explorer/hooks'
import { generateSnippetTitle } from '@/components/interfaces/SQLEditor/SQLEditor.constants'
import { createSqlSnippetSkeletonV2 } from '@/components/interfaces/SQLEditor/SQLEditor.utils'
import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'
import {
  FGA_PERMISSIONS,
  useAsyncCheckUserContentPermissions,
} from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useProfile } from '@/lib/profile'
import { useSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { useSqlEditorSessionSnapshot } from '@/state/sql-editor/sql-editor-session-state'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

export const useCanOpenLogsQuery = () => {
  const isLogsSourceEnabled = useFlag('sqlEditorLogsSource')
  const isOtelLogsEnabled = useFlag('otelLegacyLogs')
  return isLogsSourceEnabled && isOtelLogsEnabled
}

export const useLogsQueryDestination = () =>
  useIsExplorerEnabled() ? ('Explorer' as const) : ('SQL editor' as const)

export const useOpenLogsQuery = () => {
  const navigate = useNavigate()
  const { ref } = useParams()
  const { profile, isLoading: isProfileLoading } = useProfile()
  const { data: project, isPending: isProjectPending } = useSelectedProjectQuery()
  const destination = useLogsQueryDestination()
  const isExplorerEnabled = destination === 'Explorer'
  const {
    can: canCreateSnippet,
    isLoading: isPermissionLoading,
    isSuccess: isPermissionSuccess,
  } = useAsyncCheckUserContentPermissions(FGA_PERMISSIONS.PROJECT.SNIPPETS_WRITE, {
    mode: 'create',
    type: 'log_sql',
  })
  const { createQuery } = useCreateQuery()
  const sqlEditorSnap = useSqlEditorV2StateSnapshot()
  const sessionSnap = useSqlEditorSessionSnapshot()
  const { requestSave } = useSqlEditorSaveCoordinator()

  let disabledReason: string | undefined
  if (isProjectPending) disabledReason = 'Loading project. Try again in a moment.'
  else if (!ref || !project) disabledReason = 'Project unavailable. Refresh the page to try again.'
  else if (!isExplorerEnabled && isProfileLoading)
    disabledReason = 'Loading your profile. Try again in a moment.'
  else if (!isExplorerEnabled && !profile)
    disabledReason = 'Profile unavailable. Refresh the page to try again.'
  else if (!isExplorerEnabled && isPermissionLoading)
    disabledReason = 'Checking permissions. Try again in a moment.'
  else if (!isExplorerEnabled && !isPermissionSuccess)
    disabledReason = 'Permissions unavailable. Refresh the page to try again.'
  else if (!isExplorerEnabled && !canCreateSnippet)
    disabledReason =
      'You need permission to create queries. Ask a project administrator for access.'

  const openLogsQuery = useCallback(
    ({ sql, timeRange = DEFAULT_LOG_TIME_RANGE }: { sql: string; timeRange?: TimeRange }) => {
      if (disabledReason) {
        toast.error(disabledReason)
        return
      }
      if (!ref || !project) return
      const name = generateSnippetTitle()

      if (isExplorerEnabled) {
        createQuery({ sql, name, source: { _tag: 'logs', time_range: timeRange } })
        return
      }

      if (!profile) return

      const snippet = createSqlSnippetSkeletonV2({
        name,
        sql,
        owner_id: profile.id,
        project_id: project.id,
        source: 'logs',
      })
      sqlEditorSnap.addSnippet({ projectRef: ref, snippet })
      sessionSnap.setLogRange(snippet.id, timeRange)
      requestSave(snippet.id)

      void navigate({ to: '/project/$ref/sql/$id', params: { ref, id: snippet.id } })
    },
    [
      disabledReason,
      ref,
      project,
      isExplorerEnabled,
      createQuery,
      profile,
      sqlEditorSnap,
      sessionSnap,
      requestSave,
      navigate,
    ]
  )

  return useMemo(
    () => ({ openLogsQuery, destination, disabledReason }),
    [openLogsQuery, destination, disabledReason]
  )
}
