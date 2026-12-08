import { getRouteApi, useNavigate, useParams } from '@tanstack/react-router'
import { uniq } from 'lodash'
import { useMemo } from 'react'
import { Button, Card, CardContent } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageSection,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericTableLoader } from 'ui-patterns/ShimmeringLoader'

import { DeleteAnalyticsBucketModal } from '../DeleteAnalyticsBucketModal'
import { useSelectedAnalyticsBucket } from '../useSelectedAnalyticsBucket'
import { ExtensionNeedsUpgrade, ExtensionNotInstalled, WrapperMissing } from './BucketCallouts'
import { BucketHeader } from './BucketHeader'
import { CreateTableInstructions } from './CreateTable/CreateTableInstructions'
import { NamespaceWithTables } from './NamespaceWithTables'
import { SimpleConfigurationDetails } from './SimpleConfigurationDetails'
import { useAnalyticsBucketAssociatedEntities } from './useAnalyticsBucketAssociatedEntities'
import { useIcebergWrapperExtension } from './useIcebergWrapper'
import { INTEGRATIONS } from '@/components/interfaces/Integrations/Landing/Integrations.constants'
import { WrapperMeta } from '@/components/interfaces/Integrations/Wrappers/Wrappers.types'
import {
  convertKVStringArrayToJson,
  formatWrapperTables,
} from '@/components/interfaces/Integrations/Wrappers/Wrappers.utils'
import { AlertError } from '@/components/ui/AlertError'
import { useDatabaseExtensionsQuery } from '@/data/database-extensions/database-extensions-query'
import { useIcebergNamespacesQuery } from '@/data/storage/iceberg-namespaces-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { navigateToUrl } from '@/lib/navigation'

const analyticsBucketRouteApi = getRouteApi('/project/$ref/storage/analytics/buckets/$bucketId')

export const AnalyticBucketDetails = () => {
  const navigate = useNavigate()
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const updateSearch = useUpdateSearch('/project/$ref/storage/analytics/buckets/$bucketId')
  const { data: project } = useSelectedProjectQuery()
  const { state: extensionState } = useIcebergWrapperExtension()
  const {
    data: bucket,
    error: bucketError,
    isSuccess: isSuccessBucket,
    isError: isErrorBucket,
  } = useSelectedAnalyticsBucket()

  const showDeleteModal = analyticsBucketRouteApi.useSearch({ select: (s) => s.delete ?? false })
  const { icebergWrapper: wrapperInstance, isLoadingWrapperInstance } =
    useAnalyticsBucketAssociatedEntities({
      projectRef,
      bucketId: bucket?.name,
    })

  const wrapperValues = convertKVStringArrayToJson(wrapperInstance?.server_options ?? [])
  const integration = INTEGRATIONS.find((i) => i.id === 'iceberg_wrapper' && i.type === 'wrapper')
  const wrapperMeta = (integration?.type === 'wrapper' && integration.meta) as WrapperMeta
  const state = isLoadingWrapperInstance
    ? 'loading'
    : extensionState === 'installed'
      ? wrapperInstance
        ? 'added'
        : 'missing'
      : extensionState

  const wrapperTables = useMemo(() => {
    if (!wrapperInstance) return []
    return formatWrapperTables(wrapperInstance, wrapperMeta!)
  }, [wrapperInstance, wrapperMeta])

  const { data: extensionsData } = useDatabaseExtensionsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const wrappersExtension = extensionsData?.find((ext) => ext.name === 'wrappers')

  const { data: namespacesData = [], isPending: isLoadingNamespaces } = useIcebergNamespacesQuery({
    projectRef,
    warehouse: wrapperValues.warehouse,
  })

  const namespaces = useMemo(() => {
    const fdwNamespaces = wrapperTables.map((t) => (t.table as string).split('.')[0])
    const namespaces = uniq([...fdwNamespaces, ...(namespacesData ?? [])])

    return namespaces.map((namespace) => {
      const tables = wrapperTables.filter((t) => (t.table as string).split('.')[0] === namespace)
      const schema = tables[0]?.schema

      return {
        namespace: namespace,
        schema: schema,
        tables: tables,
      }
    })
  }, [wrapperTables, namespacesData])

  return (
    <>
      {isErrorBucket ? (
        <PageContainer size="default">
          <PageSection>
            <AlertError subject="Failed to fetch analytics buckets" error={bucketError} />
          </PageSection>
        </PageContainer>
      ) : (
        <PageContainer size="default">
          {state === 'loading' ? (
            <PageSection>
              <BucketHeader showActions={false} />
              <GenericTableLoader />
            </PageSection>
          ) : state === 'not-installed' ? (
            <ExtensionNotInstalled
              bucketName={bucket?.name}
              projectRef={project?.ref!}
              wrapperMeta={wrapperMeta}
              wrappersExtension={wrappersExtension!}
            />
          ) : state === 'needs-upgrade' ? (
            <ExtensionNeedsUpgrade
              bucketName={bucket?.name}
              projectRef={project?.ref!}
              wrapperMeta={wrapperMeta}
              wrappersExtension={wrappersExtension!}
            />
          ) : state === 'missing' ? (
            <WrapperMissing bucketName={bucket?.name} />
          ) : state === 'added' && wrapperInstance ? (
            <>
              <PageSection>
                <BucketHeader />

                {isLoadingNamespaces || isLoadingWrapperInstance ? (
                  <GenericTableLoader headers={['Name']} />
                ) : namespaces.length === 0 ? (
                  <CreateTableInstructions />
                ) : (
                  <div className="flex flex-col gap-y-10">
                    {namespaces.map(({ namespace, schema, tables }) => (
                      <NamespaceWithTables
                        key={namespace}
                        namespace={namespace}
                        schema={schema}
                        tables={tables as any}
                        wrapperValues={wrapperValues}
                      />
                    ))}
                  </div>
                )}
              </PageSection>

              <SimpleConfigurationDetails bucketName={bucket?.name} />
            </>
          ) : null}

          <PageSection>
            <PageSectionMeta>
              <PageSectionSummary>
                <PageSectionTitle>Manage</PageSectionTitle>
              </PageSectionSummary>
            </PageSectionMeta>
            <Card>
              <CardContent className="flex flex-col md:flex-row md:justify-between gap-y-4 gap-x-8 md:items-center">
                <div className="flex flex-col">
                  <h3>Delete bucket</h3>
                  <p className="text-sm text-foreground-lighter">
                    This will also delete any data in your bucket. Make sure you have a backup if
                    you want to keep your data.
                  </p>
                </div>
                <Button
                  variant="danger"
                  disabled={!bucket?.name || !isSuccessBucket}
                  onClick={() => void updateSearch({ delete: true }, { replace: false })}
                >
                  Delete bucket
                </Button>
              </CardContent>
            </Card>
          </PageSection>
        </PageContainer>
      )}

      <DeleteAnalyticsBucketModal
        visible={showDeleteModal}
        bucketId={bucket?.name}
        onClose={() => void updateSearch({ delete: undefined }, { replace: false })}
        onSuccess={() => void navigateToUrl(navigate, `/project/${projectRef}/storage/analytics`)}
      />
    </>
  )
}
