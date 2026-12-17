import { screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Route } from '@/routes/project/$ref/logs/index'
import { renderRoute } from '@/tests/lib/route-render'

const { authState, signOut } = vi.hoisted(() => ({
  signOut: () => Promise.resolve(),
  authState: { current: { isLoading: false, session: null as object | null } },
}))

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
    useAuth: () => authState.current,
  }
})

vi.mock('@/lib/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth')>()
  return { ...actual, useSignOut: () => signOut }
})

vi.mock('@/hooks/misc/useIsFeatureEnabled', () => ({
  useIsFeatureEnabled: () => true,
}))

vi.mock('@/components/layouts/ProjectLayout', () => ({
  ProjectLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/interfaces/UnifiedLogs/UnifiedLogs', () => ({
  UnifiedLogs: () => <div>Unified logs view</div>,
}))

const renderLogsIndex = () =>
  renderRoute(Route, { routeId: '/project/$ref/logs/', url: '/project/default/logs' })

describe('/project/$ref/logs', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/project/default/logs')
  })

  afterEach(() => {
    authState.current = { isLoading: false, session: null }
  })

  it('redirects to sign-in with a return destination when there is no session', async () => {
    const { router } = await renderLogsIndex()

    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))
    expect(router.state.location.search).toEqual({ returnTo: '/project/default/logs' })
  })

  it('renders the logs view when signed in', async () => {
    authState.current = { isLoading: false, session: { user: { id: 'user-id' } } }

    const { router } = await renderLogsIndex()

    expect(await screen.findByText('Unified logs view')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/project/default/logs')
  })
})
