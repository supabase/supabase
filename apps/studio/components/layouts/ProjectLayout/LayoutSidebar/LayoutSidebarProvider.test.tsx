import { QueryClient } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { z } from 'zod'

import { LayoutSidebarProvider, SIDEBAR_KEY_VALUES, SIDEBAR_KEYS } from './LayoutSidebarProvider'
import { projectKeys } from '@/data/projects/keys'
import { searchEnum } from '@/lib/search-params'
import { sidebarManagerState } from '@/state/sidebar-manager-state'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

vi.mock('@/components/ui/AIAssistantPanel/AIAssistant', () => ({
  AIAssistant: () => <div>Assistant content</div>,
}))
vi.mock('@/components/ui/EditorPanel/EditorPanel', () => ({
  EditorPanel: () => <div>Editor content</div>,
}))

const sidebarSearchSchema = z.object({
  sidebar: searchEnum(SIDEBAR_KEY_VALUES),
})

type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

const PROJECT_REF = 'default'

const PROJECT: ProjectDetailResponse = {
  cloud_provider: 'AWS',
  connectionString: `postgresql://postgres:password@db.${PROJECT_REF}.supabase.co:5432/postgres`,
  db_host: `db.${PROJECT_REF}.supabase.co`,
  high_availability: false,
  id: 1,
  infra_compute_size: 'micro',
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Production',
  organization_id: 1,
  ref: PROJECT_REF,
  region: 'us-east-1',
  restUrl: `https://${PROJECT_REF}.supabase.co`,
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00.000Z',
}

const resetSidebarManagerState = () => {
  Object.keys(sidebarManagerState.sidebars).forEach((id) => {
    sidebarManagerState.unregisterSidebar(id)
  })
  sidebarManagerState.closeActive()
}

const SidebarParamProbe = () => {
  const sidebar = useSearch({ strict: false, select: (s) => s.sidebar })
  return <div data-testid="sidebar-param">{sidebar ?? ''}</div>
}

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

const renderWithSidebarParam = (
  sidebarId: string,
  {
    project,
    projectResponse,
  }: {
    project?: ProjectDetailResponse
    projectResponse?: () => Promise<Response> | Response
  } = {}
) => {
  const queryClient = createQueryClient()
  if (project) {
    queryClient.setQueryData(projectKeys.detail(PROJECT_REF), project)
  }

  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: projectResponse ?? (() => HttpResponse.json<ProjectDetailResponse>(PROJECT)),
  })

  const router = createTestRouter(`/project/${PROJECT_REF}?sidebar=${sidebarId}`, undefined, {
    validateSearch: sidebarSearchSchema,
  })
  const initialHistoryLength = router.history.length
  const navigateSpy = vi.spyOn(router, 'navigate')

  customRender(
    <LayoutSidebarProvider>
      <SidebarParamProbe />
    </LayoutSidebarProvider>,
    {
      queryClient,
      router,
    }
  )

  return { queryClient, router, navigateSpy, initialHistoryLength }
}

describe('LayoutSidebarProvider sidebar deep link', () => {
  let releaseProject = () => {}

  beforeEach(() => {
    resetSidebarManagerState()
    localStorage.clear()
    releaseProject = () => {}
  })

  afterEach(() => {
    releaseProject()
    localStorage.clear()
  })

  test.each([SIDEBAR_KEYS.ADVISOR_PANEL, SIDEBAR_KEYS.AI_ASSISTANT])(
    'does not clear ?sidebar=%s on initial mount, and clears it after the sidebar closes',
    async (sidebarId) => {
      const { router, navigateSpy, initialHistoryLength } = renderWithSidebarParam(sidebarId, {
        project: PROJECT,
      })

      await waitFor(() => {
        expect(sidebarManagerState.activeSidebar?.id).toBe(sidebarId)
      })

      expect(screen.getByTestId('sidebar-param').textContent).toBe(sidebarId)
      expect(navigateSpy).not.toHaveBeenCalled()

      act(() => {
        sidebarManagerState.closeActive()
      })

      await waitFor(() => {
        expect(router.state.location.searchStr).toBe('')
        expect(screen.getByTestId('sidebar-param').textContent).toBe('')
      })
      expect(navigateSpy).toHaveBeenCalledTimes(1)
      expect(navigateSpy).toHaveBeenCalledWith(expect.objectContaining({ replace: true }))
      expect(router.history.length).toBe(initialHistoryLength)
      expect(router.state.location.search.sidebar).toBeUndefined()
    }
  )

  test.each([
    [SIDEBAR_KEYS.AI_ASSISTANT, 'Assistant content'],
    [SIDEBAR_KEYS.EDITOR_PANEL, 'Editor content'],
  ])('hides %s when leaving the project before the sidebar unregisters', async (id, text) => {
    renderWithSidebarParam(id, { project: PROJECT })
    await waitFor(() => expect(sidebarManagerState.activeSidebar?.id).toBe(id))

    // Keep the registered content mounted as the route changes, like the mobile sheet.
    const { router } = customRender(<>{sidebarManagerState.activeSidebar?.component()}</>, {
      initialUrl: `/project/${PROJECT_REF}`,
    })
    expect(await screen.findByText(text)).toBeInTheDocument()

    await act(() => router.navigate({ to: '/org/$slug', params: { slug: 'acme' } }))
    expect(screen.queryByText(text)).not.toBeInTheDocument()
  })

  test('does not clear ?sidebar= when the open sidebar unregisters', async () => {
    const { router, navigateSpy } = renderWithSidebarParam(SIDEBAR_KEYS.AI_ASSISTANT, {
      project: PROJECT,
    })

    await waitFor(() => {
      expect(sidebarManagerState.activeSidebar?.id).toBe(SIDEBAR_KEYS.AI_ASSISTANT)
    })

    act(() => {
      sidebarManagerState.unregisterSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    })

    await waitFor(() => {
      expect(sidebarManagerState.activeSidebar).toBeUndefined()
    })

    expect(screen.getByTestId('sidebar-param').textContent).toBe(SIDEBAR_KEYS.AI_ASSISTANT)
    expect(router.state.location.searchStr).toBe(`?sidebar=${SIDEBAR_KEYS.AI_ASSISTANT}`)
    expect(navigateSpy).not.toHaveBeenCalled()
  })

  test('clears ?sidebar= when the sidebar closes before the project loads', async () => {
    const projectReleased = new Promise<void>((resolve) => {
      releaseProject = resolve
    })

    const { queryClient, router, navigateSpy, initialHistoryLength } = renderWithSidebarParam(
      SIDEBAR_KEYS.ADVISOR_PANEL,
      {
        projectResponse: async () => {
          await projectReleased
          return HttpResponse.json<ProjectDetailResponse>(PROJECT)
        },
      }
    )

    await waitFor(() => {
      expect(sidebarManagerState.activeSidebar?.id).toBe(SIDEBAR_KEYS.ADVISOR_PANEL)
    })
    expect(queryClient.getQueryData(projectKeys.detail(PROJECT_REF))).toBeUndefined()

    act(() => {
      sidebarManagerState.closeActive()
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('')
      expect(screen.getByTestId('sidebar-param').textContent).toBe('')
    })
    expect(navigateSpy).toHaveBeenCalledTimes(1)
    expect(navigateSpy).toHaveBeenCalledWith(expect.objectContaining({ replace: true }))
    expect(router.history.length).toBe(initialHistoryLength)
  })

  // guards opened-sidebar tracking being recorded above the !project guard. a later close still has to clear ?sidebar=.
  test('clears ?sidebar= on close when the panel opened before the project loaded', async () => {
    const projectReleased = new Promise<void>((resolve) => {
      releaseProject = resolve
    })

    const { queryClient, router, navigateSpy, initialHistoryLength } = renderWithSidebarParam(
      SIDEBAR_KEYS.ADVISOR_PANEL,
      {
        projectResponse: async () => {
          await projectReleased
          return HttpResponse.json<ProjectDetailResponse>(PROJECT)
        },
      }
    )

    await waitFor(() => {
      expect(sidebarManagerState.activeSidebar?.id).toBe(SIDEBAR_KEYS.ADVISOR_PANEL)
    })
    expect(navigateSpy).not.toHaveBeenCalled()

    releaseProject()
    await waitFor(() => {
      expect(queryClient.getQueryData(projectKeys.detail(PROJECT_REF))).toBeTruthy()
    })

    act(() => {
      sidebarManagerState.closeActive()
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('')
      expect(screen.getByTestId('sidebar-param').textContent).toBe('')
    })
    expect(navigateSpy).toHaveBeenCalledTimes(1)
    expect(navigateSpy).toHaveBeenCalledWith(expect.objectContaining({ replace: true }))
    expect(router.history.length).toBe(initialHistoryLength)
  })

  test('ignores invalid ?sidebar= values without writing on mount', async () => {
    const { navigateSpy } = renderWithSidebarParam('not-a-sidebar', { project: PROJECT })

    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeDefined()
    })

    expect(sidebarManagerState.activeSidebar).toBeUndefined()
    expect(screen.getByTestId('sidebar-param').textContent).toBe('')
    expect(navigateSpy).not.toHaveBeenCalled()
  })
})
