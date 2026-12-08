import { useParams } from '@tanstack/react-router'
import { useMemo } from 'react'
import { toast } from 'sonner'
import { Button } from 'ui'

import { isOAuthInstalled, type ProjectOAuthIntegrationData } from '../../../Landing/Landing.utils'
import type { IntegrationDefinition } from '@/components/interfaces/Integrations/Landing/Integrations.constants'
import { useInstallOAuthIntegrationMutation } from '@/data/marketplace/install-oauth-integration-mutation'

interface InstallOAuthIntegrationButtonProps {
  integration: IntegrationDefinition
  data: ProjectOAuthIntegrationData
  isLoading: boolean
}

export function InstallOAuthIntegrationButton({
  integration,
  data,
  isLoading,
}: InstallOAuthIntegrationButtonProps) {
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })

  const { mutate: installOAuthIntegration, isPending: isInstalling } =
    useInstallOAuthIntegrationMutation({
      onSuccess: (data) => {
        if ('redirectUrl' in data) {
          if (!data.redirectUrl) {
            toast.error('Failed to redirect because redirect URL is invalid')
            return
          }
          window.open(data.redirectUrl, '_blank', 'noreferrer')
        } else {
          toast.error('Failed to start integration installation')
        }
      },
    })

  const isIntegrationInstalled = useMemo(() => {
    if (!integration) return false

    return isOAuthInstalled({ integration, projectData: data })
  }, [data, integration])

  const handleInstallClick = async () => {
    if (!integration) return
    if (!integration.id) return toast.error('Listing ID is required')

    installOAuthIntegration({ projectRef, listingSlug: integration.id })
  }

  return (
    <>
      {isIntegrationInstalled ? (
        <Button disabled variant="outline" className="shrink-0">
          Installed
        </Button>
      ) : (
        <Button
          variant="primary"
          className="shrink-0"
          loading={isInstalling || isLoading}
          disabled={isLoading}
          onClick={handleInstallClick}
        >
          Install integration
        </Button>
      )}
    </>
  )
}
