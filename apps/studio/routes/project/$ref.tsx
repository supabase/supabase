import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'
import { useFlag } from 'common'
import { useEffect } from 'react'

import { DefaultLayout } from '@/components/layouts/DefaultLayout'
import { projectDetailQueryOptions } from '@/data/projects/project-detail-query'
import { setDashboardPreferencesFlagEnabled } from '@/data/read-replicas/replicas-query'

export const Route = createFileRoute('/project/$ref')({
  loader: ({ context, params, cause }) => {
    if (!params.ref || params.ref === '_') return

    // Fire-and-forget so navigation never blocks on or crashes into the root error boundary;
    // ProjectLayout owns loading, auth, and error states.
    void context.queryClient
      .ensureQueryData(
        projectDetailQueryOptions({
          ref: params.ref,
          skipWake: cause === 'preload',
        })
      )
      .catch(() => {})
  },
  component: ProjectShell,
})

function ProjectShell() {
  const showDashboardPreferences = useFlag('dashboardPreferences')
  const shouldSkipLayout = useMatches({
    select: (matches) =>
      matches.some(
        (match) =>
          (match.staticData as { skipProjectLayout?: boolean } | undefined)?.skipProjectLayout
      ),
  })

  useEffect(() => {
    setDashboardPreferencesFlagEnabled(showDashboardPreferences)
  }, [showDashboardPreferences])

  if (shouldSkipLayout) return <Outlet />

  return (
    <DefaultLayout>
      <Outlet />
    </DefaultLayout>
  )
}
