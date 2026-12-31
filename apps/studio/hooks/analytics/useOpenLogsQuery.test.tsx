import { renderHook, act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useOpenLogsQuery } from './useOpenLogsQuery'
import { hasUnsavedChanges } from '@/state/sql-editor/sql-editor-lifecycle'

const mocks = vi.hoisted(() => ({
  explorer: false,
  canCreate: true,
  permissionLoading: false,
  permissionSuccess: true,
  project: { id: 1, ref: 'project-ref' } as { id: number; ref: string } | undefined,
  profile: { id: 42 } as { id: number } | undefined,
  projectPending: false,
  profileLoading: false,
  createQuery: vi.fn(),
  addSnippet: vi.fn(),
  setLogRange: vi.fn(),
  addNeedsSaving: vi.fn(),
  navigate: vi.fn(),
  error: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => mocks.navigate }))
vi.mock('@/hooks/misc/routeParams', () => ({ useProjectRef: () => 'project-ref' }))
vi.mock('common', () => ({
  IS_PLATFORM: true,
  useFlag: () => true,
}))
vi.mock('sonner', () => ({ toast: { error: mocks.error } }))
vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsExplorerEnabled: () => mocks.explorer,
}))
vi.mock('@/components/interfaces/Explorer/hooks', () => ({
  useCreateQuery: () => ({ createQuery: mocks.createQuery }),
}))
vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({ data: mocks.project, isPending: mocks.projectPending }),
}))
vi.mock('@/hooks/misc/useCheckPermissionsV2', () => ({
  FGA_PERMISSIONS: { PROJECT: { SNIPPETS_WRITE: 'project_snippets_write' } },
  useAsyncCheckUserContentPermissions: () => ({
    can: mocks.canCreate,
    isLoading: mocks.permissionLoading,
    isSuccess: mocks.permissionSuccess,
  }),
}))
vi.mock('@/lib/profile', () => ({
  useProfile: () => ({ profile: mocks.profile, isLoading: mocks.profileLoading }),
}))
vi.mock('@/state/sql-editor/sql-editor-session-state', () => ({
  useSqlEditorSessionSnapshot: () => ({ setLogRange: mocks.setLogRange }),
}))
vi.mock('@/state/sql-editor/sql-editor-state', () => ({
  useSqlEditorV2StateSnapshot: () => ({
    addSnippet: mocks.addSnippet,
    addNeedsSaving: mocks.addNeedsSaving,
  }),
}))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.canCreate = true
  mocks.permissionLoading = false
  mocks.permissionSuccess = true
  mocks.explorer = false
  mocks.project = { id: 1, ref: 'project-ref' }
  mocks.profile = { id: 42 }
  mocks.projectPending = false
  mocks.profileLoading = false
})

describe('opening logs queries', () => {
  it.each([false, true])('blocks missing project with Explorer enabled: %s', (explorer) => {
    mocks.explorer = explorer
    mocks.project = undefined
    const { result } = renderHook(useOpenLogsQuery)
    expect(result.current.disabledReason).toMatch(/Refresh/)
    act(() => result.current.openLogsQuery({ sql: 'select timestamp from logs' }))
    expect(mocks.createQuery).not.toHaveBeenCalled()
    expect(mocks.addSnippet).not.toHaveBeenCalled()
    expect(mocks.error).toHaveBeenCalled()
  })

  it('disables both destinations while project context loads', () => {
    mocks.projectPending = true
    const { result, rerender } = renderHook(useOpenLogsQuery)
    expect(result.current.disabledReason).toMatch(/Loading project/)
    mocks.explorer = true
    rerender()
    expect(result.current.disabledReason).toMatch(/Loading project/)
  })

  it('blocks SQL editor while the profile loads and offers recovery if unavailable', () => {
    mocks.profile = undefined
    mocks.profileLoading = true
    const { result, rerender } = renderHook(useOpenLogsQuery)
    expect(result.current.disabledReason).toMatch(/Loading your profile/)
    act(() => result.current.openLogsQuery({ sql: 'select timestamp from logs' }))
    expect(mocks.addSnippet).not.toHaveBeenCalled()
    mocks.profileLoading = false
    rerender()
    expect(result.current.disabledReason).toMatch(/Refresh/)
  })

  it('opens Explorer with the selected range even while the profile loads', () => {
    mocks.explorer = true
    mocks.profile = undefined
    mocks.profileLoading = true
    const { result } = renderHook(useOpenLogsQuery)
    expect(result.current.destination).toBe('Explorer')
    expect(result.current.disabledReason).toBeUndefined()
    const timeRange = { _tag: 'relative_time_range' as const, unit: 'hour' as const, amount: 2 }
    act(() => result.current.openLogsQuery({ sql: 'select timestamp from logs', timeRange }))
    expect(mocks.createQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        sql: 'select timestamp from logs',
        source: { _tag: 'logs', time_range: timeRange },
      })
    )
    expect(mocks.addSnippet).not.toHaveBeenCalled()
  })

  it('blocks denied SQL writes while allowing Explorer drafts', () => {
    mocks.canCreate = false
    const { result, rerender } = renderHook(useOpenLogsQuery)
    expect(result.current.disabledReason).toMatch(/administrator/)
    act(() => result.current.openLogsQuery({ sql: 'select timestamp from logs' }))
    expect(mocks.addNeedsSaving).not.toHaveBeenCalled()
    mocks.explorer = true
    rerender()
    expect(result.current.disabledReason).toBeUndefined()
    act(() => result.current.openLogsQuery({ sql: 'select timestamp from logs' }))
    expect(mocks.createQuery).toHaveBeenCalled()
  })

  it('opens a saveable SQL draft with its logs range through the normal save queue', () => {
    const { result } = renderHook(useOpenLogsQuery)
    const timeRange = { _tag: 'relative_time_range' as const, unit: 'hour' as const, amount: 2 }
    expect(result.current.destination).toBe('SQL editor')
    expect(result.current.disabledReason).toBeUndefined()
    act(() => result.current.openLogsQuery({ sql: 'select timestamp from logs', timeRange }))
    expect(mocks.addSnippet).toHaveBeenCalledWith(
      expect.objectContaining({
        projectRef: 'project-ref',
        snippet: expect.objectContaining({
          type: 'log_sql',
          owner_id: 42,
          content: expect.objectContaining({ unchecked_sql: 'select timestamp from logs' }),
        }),
      })
    )
    const snippet = mocks.addSnippet.mock.calls[0][0].snippet
    expect(hasUnsavedChanges(snippet.status)).toBe(true)
    const snippetId = snippet.id
    expect(mocks.setLogRange).toHaveBeenCalledWith(snippetId, timeRange)
    expect(mocks.addNeedsSaving).toHaveBeenCalledWith(snippetId)
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/project/$ref/sql/$id',
      params: { ref: 'project-ref', id: snippetId },
    })
    expect(mocks.createQuery).not.toHaveBeenCalled()
  })
})
