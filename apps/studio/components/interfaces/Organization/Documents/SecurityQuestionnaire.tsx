import { Link } from '@tanstack/react-router'
import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { NoPermission } from '@/components/ui/NoPermission'
import { getDocument } from '@/data/documents/document-query'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useTrack } from '@/lib/telemetry/track'

export const SecurityQuestionnaire = () => {
  const { data: organization } = useSelectedOrganizationQuery()
  const slug = organization?.slug

  const track = useTrack()
  const { can: canReadSubscriptions, isLoading: isLoadingPermissions } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const { hasAccess: hasAccessToQuestionnaire, isLoading: isLoadingEntitlement } =
    useCheckEntitlements('security.questionnaire')

  const fetchQuestionnaire = async (orgSlug: string) => {
    try {
      const questionnaireLink = await getDocument({
        orgSlug,
        docType: 'standard-security-questionnaire',
      })
      if (questionnaireLink?.fileUrl) window.open(questionnaireLink.fileUrl, '_blank')
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error occurred'
      toast.error(`Failed to download Security Questionnaire: ${message}`)
    }
  }

  const handleDownloadClick = () => {
    if (!slug) return

    track('document_view_button_clicked', { documentName: 'Standard Security Questionnaire' })
    fetchQuestionnaire(slug)
  }

  return (
    <PageSection orientation="horizontal">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Standard Security Questionnaire</PageSectionTitle>
          <PageSectionDescription className="space-y-2">
            <p>
              Organizations on Team Plan or above have access to our standard security
              questionnaire.
            </p>
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        {isLoadingPermissions || isLoadingEntitlement ? (
          <div className="@lg:flex items-center justify-center h-full">
            <ShimmeringLoader className="w-24" />
          </div>
        ) : !canReadSubscriptions ? (
          <NoPermission resourceText="access our security questionnaire" />
        ) : !hasAccessToQuestionnaire ? (
          <div className="@lg:flex items-center justify-center h-full">
            <Button asChild>
              <Link
                to="/org/$slug/billing"
                params={{ slug: slug ?? '_' }}
                search={{ panel: 'subscriptionPlan', source: 'securityQuestionnaire' }}
              >
                Upgrade to Team
              </Link>
            </Button>
          </div>
        ) : (
          <div className="@lg:flex items-center justify-center h-full">
            <Button icon={<DownloadIcon />} onClick={handleDownloadClick} disabled={!slug}>
              Download Questionnaire
            </Button>
          </div>
        )}
      </PageSectionContent>
    </PageSection>
  )
}
