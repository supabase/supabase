import { createFileRoute, Link } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'
import { z } from 'zod'

import { isVercelUrl } from '@/components/interfaces/Integrations/Vercel/VercelIntegration.utils'
import {
  VercelIntegrationFooter,
  VercelIntegrationInterstitialErrorState,
  VercelIntegrationLogo,
} from '@/components/interfaces/Integrations/Vercel/VercelIntegrationInterstitial'
import { ProjectCreationForm } from '@/components/interfaces/ProjectCreation/ProjectCreationForm'
import { InterstitialLayout } from '@/components/layouts/InterstitialLayout'
import { useProjectSettingsV2Query } from '@/data/config/project-settings-v2-query'
import { useIntegrationsQuery } from '@/data/integrations/integrations-query'
import { useIntegrationVercelConnectionsCreateMutation } from '@/data/integrations/integrations-vercel-connections-create-mutation'
import { useVercelProjectsQuery } from '@/data/integrations/integrations-vercel-projects-query'
import { withAuth } from '@/hooks/misc/withAuth'
import { getErrorMessage } from '@/lib/get-error-message'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'
import { useIntegrationInstallationSnapshot } from '@/state/integration-installation'

const vercelDeployButtonNewProjectSearchSchema = z.object({
  organizationSlug: searchString(),
  currentProjectId: searchString(),
  externalId: searchString(),
  'external-id': searchString(),
  next: searchString(),
  projectName: searchString(),
})

export const Route = createFileRoute('/integrations/vercel/$slug/deploy-button/new-project')({
  validateSearch: vercelDeployButtonNewProjectSearchSchema,
  component: VercelDeployButtonNewProjectRoute,
})

function VercelDeployButtonNewProjectRoute() {
  return <VercelIntegrationWithAuth />
}

const PAGE_TITLE = buildStudioPageTitle({
  section: 'Create Vercel Project',
  brand: 'Supabase',
})

function VercelIntegration() {
  const { slug } = Route.useParams()
  const { next, currentProjectId: foreignProjectId } = Route.useSearch()
  const snapshot = useIntegrationInstallationSnapshot()

  const [newProjectRef, setNewProjectRef] = useState<string>()
  const [connectionError, setConnectionError] = useState<string>()
  const [isConnecting, setIsConnecting] = useState(false)
  const [isConnectionComplete, setIsConnectionComplete] = useState(false)

  const {
    data: integrationData,
    isPending: isLoadingIntegrations,
    isError: isIntegrationsError,
    error: integrationsError,
    refetch: refetchIntegrations,
  } = useIntegrationsQuery()
  const organizationIntegration = integrationData?.find(
    (x) => x.organization.slug === slug && x.integration.name === 'Vercel'
  )

  const { data: vercelProjects } = useVercelProjectsQuery(
    { organization_integration_id: organizationIntegration?.id },
    { enabled: organizationIntegration !== undefined }
  )

  // Wait for the new project to be created before creating the connection
  const {
    data,
    isSuccess,
    isError: isProjectSettingsError,
    error: projectSettingsError,
    refetch: refetchProjectSettings,
  } = useProjectSettingsV2Query(
    { projectRef: newProjectRef },
    {
      enabled: newProjectRef !== undefined,
      // refetch until the project is created
      refetchInterval: (query) => {
        const data = query.state.data
        return ((data?.service_api_keys ?? []).length ?? 0) > 0 ? false : 1000
      },
    }
  )

  const { mutateAsync: createConnections } = useIntegrationVercelConnectionsCreateMutation()

  const connectProject = useCallback(async () => {
    const isReady = (data?.service_api_keys ?? []).length > 0

    if (!isReady || !organizationIntegration || !foreignProjectId || !newProjectRef) {
      return
    }

    const projectDetails = vercelProjects?.find((x) => x.id === foreignProjectId)
    setConnectionError(undefined)
    setIsConnecting(true)

    try {
      await createConnections({
        organizationIntegrationId: organizationIntegration.id,
        connection: {
          foreign_project_id: foreignProjectId,
          supabase_project_ref: newProjectRef,
          integration_id: '0',
          metadata: {
            ...projectDetails,
            supabaseConfig: {
              projectEnvVars: {
                write: true,
              },
            },
          },
        },
        orgSlug: slug,
      })
      snapshot.setLoading(false)
      setIsConnectionComplete(true)
      if (next && isVercelUrl(next)) window.location.href = next
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred'
      setConnectionError(message)
    } finally {
      setIsConnecting(false)
    }
  }, [
    createConnections,
    data?.service_api_keys,
    foreignProjectId,
    newProjectRef,
    next,
    organizationIntegration,
    snapshot,
    slug,
    vercelProjects,
  ])

  useEffect(() => {
    if (isSuccess && !connectionError && !isConnecting && !isConnectionComplete) {
      void connectProject()
    }
  }, [connectProject, connectionError, isConnecting, isConnectionComplete, isSuccess])

  const renderContent = () => {
    if (newProjectRef === undefined) {
      // Validate everything the connection step needs before creating a project, so we never
      // create a project we cannot connect to Vercel
      if (isLoadingIntegrations) {
        return (
          <div className="px-6 pb-6">
            <ShimmeringLoader className="h-10 w-full rounded-md py-0" />
          </div>
        )
      }

      if (isIntegrationsError) {
        return (
          <div className="px-6 pb-6">
            <VercelIntegrationInterstitialErrorState
              title="Unable to load Vercel integration"
              errorMessage={getErrorMessage(integrationsError)}
            />
          </div>
        )
      }

      if (organizationIntegration === undefined) {
        return (
          <div className="px-6 pb-6">
            <VercelIntegrationInterstitialErrorState
              title="Unable to load Vercel integration"
              errorMessage="Vercel integration not found for this organization."
            />
          </div>
        )
      }

      if (!foreignProjectId) {
        return (
          <div className="px-6 pb-6">
            <VercelIntegrationInterstitialErrorState
              title="Unable to load Vercel integration"
              errorMessage="Vercel project ID is missing from the request."
            />
          </div>
        )
      }

      return (
        <ProjectCreationForm
          slug={slug}
          isVercelIntegrationFlow
          onCreateSuccess={setNewProjectRef}
        />
      )
    }

    if (isProjectSettingsError) {
      return (
        <VercelConnectionError
          projectRef={newProjectRef}
          message={projectSettingsError?.message ?? 'Unable to check whether the project is ready.'}
          onRetry={() => void refetchProjectSettings()}
        />
      )
    }

    // An integrations refetch can drop the Vercel entry after the project was created, which would
    // otherwise leave connectProject silently waiting forever
    if (organizationIntegration === undefined && !isConnectionComplete) {
      const missingIntegrationMessage = isIntegrationsError
        ? (getErrorMessage(integrationsError, 'Unable to load the Vercel integration.') ?? '')
        : 'Vercel integration not found for this organization.'

      return (
        <VercelConnectionError
          projectRef={newProjectRef}
          message={missingIntegrationMessage}
          onRetry={() => {
            // A stale error from an earlier attempt would otherwise mask the restored integration
            // and block the effect from reconnecting
            setConnectionError(undefined)
            void refetchIntegrations()
          }}
        />
      )
    }

    if (connectionError) {
      return (
        <VercelConnectionError
          projectRef={newProjectRef}
          message={connectionError}
          onRetry={() => void connectProject()}
        />
      )
    }

    if (isConnectionComplete) {
      return (
        <div className="px-6 pb-6">
          <div className="flex flex-col gap-3">
            <Admonition
              type="success"
              title="Project connected"
              description="Your Supabase project is connected to Vercel."
            />
            <Button asChild variant="primary" block>
              <Link to="/project/$ref" params={{ ref: newProjectRef }}>
                Open project
              </Link>
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div className="px-6 pb-6">
        <div className="space-y-3" role="status">
          <p className="text-sm text-foreground-light">
            {isConnecting
              ? 'Connecting your project to Vercel'
              : 'Waiting for your project to be ready'}
          </p>
          <ShimmeringLoader className="h-2 w-full rounded-full py-0" />
        </div>
      </div>
    )
  }

  return (
    <>
      <title>{PAGE_TITLE}</title>

      <InterstitialLayout
        logo={<VercelIntegrationLogo />}
        title="Create a new project"
        description="Your project will have its own dedicated instance and full Postgres database. An API will be set up so you can easily interact with your new database."
        footer={<VercelIntegrationFooter />}
        widthClassName="max-w-2xl"
      >
        {renderContent()}
      </InterstitialLayout>
    </>
  )
}

function VercelConnectionError({
  projectRef,
  message,
  onRetry,
}: {
  projectRef: string
  message: string
  onRetry: () => void
}) {
  return (
    <div>
      <div className="px-6 pb-6">
        <Admonition
          type="danger"
          title="Unable to connect to Vercel"
          description={`Your Supabase project was still created. Error: ${message}`}
        />
      </div>
      <div className="flex h-12 items-center justify-end gap-x-2 border-t border-default bg-surface-100 px-card">
        <Button asChild>
          <Link to="/project/$ref" params={{ ref: projectRef }}>
            Open project
          </Link>
        </Button>
        <Button variant="primary" onClick={onRetry}>
          Retry connection
        </Button>
      </div>
    </div>
  )
}

const VercelIntegrationWithAuth = withAuth(VercelIntegration)
