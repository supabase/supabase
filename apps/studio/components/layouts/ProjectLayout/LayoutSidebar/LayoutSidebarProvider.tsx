import { LOCAL_STORAGE_KEYS } from 'common'
import { lazy, Suspense, useEffect, useEffectEvent, useRef, type PropsWithChildren } from 'react'

import { getSupportLinkQueryParams } from '@/components/ui/HelpPanel/HelpPanel.utils'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { useLatest } from '@/hooks/misc/useLatest'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
import {
  sidebarManagerState,
  useRegisterSidebar,
  useSidebarManagerSnapshot,
} from '@/state/sidebar-manager-state'

const AdvisorPanel = lazy(() =>
  import('@/components/ui/AdvisorPanel/AdvisorPanel').then((m) => ({ default: m.AdvisorPanel }))
)
const AIAssistant = lazy(() =>
  import('@/components/ui/AIAssistantPanel/AIAssistant').then((m) => ({ default: m.AIAssistant }))
)
const EditorPanel = lazy(() =>
  import('@/components/ui/EditorPanel/EditorPanel').then((m) => ({ default: m.EditorPanel }))
)
const HelpPanel = lazy(() =>
  import('@/components/ui/HelpPanel/HelpPanel').then((m) => ({ default: m.HelpPanel }))
)

export const SIDEBAR_KEYS = {
  AI_ASSISTANT: 'ai-assistant',
  EDITOR_PANEL: 'editor-panel',
  ADVISOR_PANEL: 'advisor-panel',
  HELP_PANEL: 'help-panel',
} as const

export type TYPEOF_SIDEBAR_KEYS = (typeof SIDEBAR_KEYS)[keyof typeof SIDEBAR_KEYS]

export const SIDEBAR_KEY_VALUES = [
  SIDEBAR_KEYS.AI_ASSISTANT,
  SIDEBAR_KEYS.EDITOR_PANEL,
  SIDEBAR_KEYS.ADVISOR_PANEL,
  SIDEBAR_KEYS.HELP_PANEL,
] as const

const { useQueryState } = createQueryHooks('__root__')

// A registered sidebar can outlive its route until the registration effect cleans up.
function ProjectSidebar({ children }: PropsWithChildren) {
  const ref = useOptionalProjectRef()
  return ref ? <Suspense fallback={null}>{children}</Suspense> : null
}

export const LayoutSidebarProvider = ({ children }: PropsWithChildren) => {
  const ref = useOptionalProjectRef()
  const { data: project } = useSelectedProjectQuery()
  const { data: org } = useSelectedOrganizationQuery()
  const track = useTrack()
  const { openSidebar, closeSidebar, activeSidebar } = useSidebarManagerSnapshot()

  const [sidebarURLParam, setSidebarParam] = useQueryState('sidebar')
  const sidebarURLParamRef = useLatest(sidebarURLParam)
  const [sidebarLocalStorage, setSidebarLocalStorage, { isSuccess: isLoadedLocalStorage }] =
    useLocalStorageQuery(LOCAL_STORAGE_KEYS.LAST_OPENED_SIDE_BAR(project?.ref ?? ''), '')

  const supportLinkQueryParams = getSupportLinkQueryParams(project, org, ref)

  const sidebarLocalStorageRef = useLatest(sidebarLocalStorage)

  useRegisterSidebar(
    SIDEBAR_KEYS.AI_ASSISTANT,
    () => (
      <ProjectSidebar>
        <AIAssistant />
      </ProjectSidebar>
    ),
    {},
    !!project
  )
  useRegisterSidebar(
    SIDEBAR_KEYS.EDITOR_PANEL,
    () => (
      <ProjectSidebar>
        <EditorPanel />
      </ProjectSidebar>
    ),
    {},
    !!project
  )
  useRegisterSidebar(
    SIDEBAR_KEYS.ADVISOR_PANEL,
    () => (
      <Suspense fallback={null}>
        <AdvisorPanel />
      </Suspense>
    ),
    {},
    true
  )
  useRegisterSidebar(
    SIDEBAR_KEYS.HELP_PANEL,
    () => (
      <Suspense fallback={null}>
        <HelpPanel
          onClose={() => closeSidebar(SIDEBAR_KEYS.HELP_PANEL)}
          projectRef={project?.ref}
          supportLinkQueryParams={supportLinkQueryParams}
        />
      </Suspense>
    ),
    {},
    true
  )

  useShortcut(SHORTCUT_IDS.AI_ASSISTANT_TOGGLE, () =>
    sidebarManagerState.toggleSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
  )
  useShortcut(SHORTCUT_IDS.INLINE_EDITOR_TOGGLE, () =>
    sidebarManagerState.toggleSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
  )

  const onSidebarChanged = useEffectEvent(
    (sidebarId: (typeof SIDEBAR_KEYS)[keyof typeof SIDEBAR_KEYS]) => {
      track('sidebar_opened', { sidebar: sidebarId })
    }
  )

  const previousSidebarIdRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    const previousSidebarId = previousSidebarIdRef.current
    previousSidebarIdRef.current = activeSidebar?.id

    // unregistering (e.g. project switch) isn't a user close
    const isClosedByUser =
      !activeSidebar &&
      previousSidebarId !== undefined &&
      previousSidebarId in sidebarManagerState.sidebars
    if (isClosedByUser && sidebarURLParamRef.current !== undefined) {
      void setSidebarParam(null)
    }

    if (!project) {
      return
    }

    if (activeSidebar) {
      onSidebarChanged(activeSidebar.id as (typeof SIDEBAR_KEYS)[keyof typeof SIDEBAR_KEYS])
      setSidebarLocalStorage(activeSidebar.id)
      return
    }

    setSidebarLocalStorage('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSidebar])

  // Prioritize URL params first, then local storage
  useEffect(() => {
    if (isLoadedLocalStorage) {
      if (sidebarURLParam && SIDEBAR_KEY_VALUES.includes(sidebarURLParam)) {
        openSidebar(sidebarURLParam)
      } else if (
        !!sidebarLocalStorageRef.current &&
        SIDEBAR_KEY_VALUES.includes(sidebarLocalStorageRef.current as TYPEOF_SIDEBAR_KEYS)
      ) {
        openSidebar(sidebarLocalStorageRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoadedLocalStorage, sidebarURLParam])

  return <>{children}</>
}
