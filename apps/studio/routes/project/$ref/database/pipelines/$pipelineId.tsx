import { createFileRoute, Link, Outlet, useMatchRoute, useNavigate } from '@tanstack/react-router'
import { FeatureFlagContext } from 'common'
import { useContext, useEffect } from 'react'
import { NavMenu, NavMenuItem } from 'ui'
import { PageNav } from 'ui-patterns/PageNav'

import { ReplicationPipelineLayout } from '@/components/interfaces/Database/Replication/ReplicationPipelineLayout'
import { useIsPipelinesEnabled } from '@/components/interfaces/Database/Replication/useIsPipelinesEnabled'

export const Route = createFileRoute('/project/$ref/database/pipelines/$pipelineId')({
  validateSearch: (search: Record<string, unknown>): { cluster_id?: string } => ({
    cluster_id: typeof search.cluster_id === 'string' ? search.cluster_id : undefined,
  }),
  component: DatabasePipelineLayout,
})

function DatabasePipelineLayout() {
  const navigate = useNavigate()
  const { ref: projectRef, pipelineId } = Route.useParams()
  const { cluster_id } = Route.useSearch()
  const matchRoute = useMatchRoute()
  const params = { ref: projectRef, pipelineId }
  const search = { cluster_id }
  const isSettings = Boolean(
    matchRoute({ to: '/project/$ref/database/pipelines/$pipelineId/settings', params })
  )
  const { hasLoaded } = useContext(FeatureFlagContext)
  const hasPipelinesDestinationAccess = useIsPipelinesEnabled()

  useEffect(() => {
    if (hasLoaded && !hasPipelinesDestinationAccess) {
      void navigate({
        to: '/project/$ref/database/pipelines',
        params: { ref: projectRef },
        replace: true,
      })
    }
  }, [navigate, hasLoaded, projectRef, hasPipelinesDestinationAccess])

  if (!hasPipelinesDestinationAccess) return null

  return (
    <ReplicationPipelineLayout
      isSettings={isSettings}
      navigation={
        <PageNav size="full">
          <NavMenu>
            <NavMenuItem active={!isSettings}>
              <Link
                to="/project/$ref/database/pipelines/$pipelineId"
                params={params}
                search={search}
              >
                Overview
              </Link>
            </NavMenuItem>
            <NavMenuItem active={isSettings}>
              <Link
                to="/project/$ref/database/pipelines/$pipelineId/settings"
                params={params}
                search={search}
              >
                Settings
              </Link>
            </NavMenuItem>
          </NavMenu>
        </PageNav>
      }
    >
      <Outlet />
    </ReplicationPipelineLayout>
  )
}
