import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Route } from '@/routes/project/$ref/logs/index'
import { renderRoute } from '@/tests/lib/route-render'

vi.mock('@/hooks/misc/useIsFeatureEnabled', () => ({
  useIsFeatureEnabled: () => true,
}))

vi.mock('@/components/layouts/ProjectLayout', () => ({
  ProjectLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/interfaces/UnifiedLogs/UnifiedLogs', () => ({
  UnifiedLogs: () => <div>Unified logs view</div>,
}))

describe('/project/$ref/logs on self-hosted', () => {
  it('opens the Logs Explorer, since unified logs is platform-only', async () => {
    const { router } = await renderRoute(Route, {
      routeId: '/project/$ref/logs/',
      url: '/project/default/logs',
    })

    await vi.waitFor(() =>
      expect(router.state.location.pathname).toBe('/project/default/logs/explorer')
    )
  })
})
