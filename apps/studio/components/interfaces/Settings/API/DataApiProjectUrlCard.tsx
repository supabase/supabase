import { getRouteApi } from '@tanstack/react-router'
import { AlertCircleIcon } from 'lucide-react'
import { useEffect, useEffectEvent } from 'react'
import { Alert, AlertTitle } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import {
  PageSection,
  PageSectionAside,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { getApiEndpoint } from '@/components/interfaces/Integrations/DataApi/DataApi.utils'
import { DatabaseSelector } from '@/components/ui/DatabaseSelector'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useLoadBalancersQuery } from '@/data/read-replicas/load-balancers-query'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { useDatabaseSelectorStateSnapshot } from '@/state/database-selector'

const projectRouteApi = getRouteApi('/project/$ref')

export const DataApiProjectUrlCard = () => {
  const { isPending: isLoading } = useSelectedProjectQuery()
  const projectRef = projectRouteApi.useParams({ select: (p) => p.ref })
  const state = useDatabaseSelectorStateSnapshot()
  const updateSearch = useUpdateSearch('/project/$ref')
  const querySource = projectRouteApi.useSearch({ select: (search) => search.source ?? null })

  const { data: resolvedEndpoint } = useProjectApiUrl({ projectRef })
  const {
    data: databases,
    isError,
    isPending: isLoadingDatabases,
  } = useReadReplicasQuery({ projectRef })
  const { data: loadBalancers } = useLoadBalancersQuery({ projectRef })

  const syncSelectedDb = useEffectEvent(() => {
    if (querySource && querySource !== state.selectedDatabaseId) {
      state.setSelectedDatabaseId(querySource)
    }
  })
  useEffect(() => {
    syncSelectedDb()
  }, [querySource, projectRef])

  const selectedDatabase = databases?.find((db) => db.identifier === state.selectedDatabaseId)
  const loadBalancerSelected = state.selectedDatabaseId === 'load-balancer'
  const replicaSelected = selectedDatabase?.identifier !== projectRef

  const endpoint = getApiEndpoint({
    selectedDatabaseId: state.selectedDatabaseId,
    projectRef,
    resolvedEndpoint,
    loadBalancers,
    selectedDatabase,
  })

  return (
    <PageSection className="first:pt-0">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>API URL</PageSectionTitle>
          <PageSectionDescription>
            {loadBalancerSelected
              ? 'RESTful endpoint for querying and managing your databases through your load balancer'
              : replicaSelected
                ? 'RESTful endpoint for querying your read replica'
                : 'RESTful endpoint for querying and managing your database'}
          </PageSectionDescription>
        </PageSectionSummary>
        <PageSectionAside>
          <DatabaseSelector
            additionalOptions={
              (loadBalancers ?? []).length > 0
                ? [{ id: 'load-balancer', name: 'API Load Balancer' }]
                : []
            }
            onSelectId={() => {
              void updateSearch({ source: undefined })
            }}
          />
        </PageSectionAside>
      </PageSectionMeta>
      <PageSectionContent>
        {isLoading || isLoadingDatabases ? (
          <div className="space-y-2">
            <ShimmeringLoader />
            <ShimmeringLoader className="w-3/4" delayIndex={1} />
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertCircleIcon size={16} />
            <AlertTitle>Failed to retrieve project URL</AlertTitle>
          </Alert>
        ) : (
          <Input copy readOnly className="font-mono" value={endpoint} />
        )}
      </PageSectionContent>
    </PageSection>
  )
}
