import { getProjectSettings } from '@/data/config/project-settings-v2-query'
import { getOrganizations } from '@/data/organizations/organizations-query'
import { getProjectDetail } from '@/data/projects/project-detail-query'
import { getAiOptInLevel, type AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'

export type AIDetails = {
  aiOptInLevel: AiOptInLevel
  orgId: number | undefined
  orgSlug: string | undefined
  planId: string | undefined
  projectRegion: string | undefined
  /** "High Compliance" in the dashboard, `is_sensitive` in the platform API. */
  isHighComplianceProject: boolean | undefined
}

// Resolves the AI opt-in level and tracing inputs for one org, or one org/project
// pair when `projectRef` is given. The identifiers come from the request body, so an
// unconfirmed org, or a project that isn't in the org, resolves to the most restrictive posture
// rather than the requested one. Without a project (an org-scoped chat), the check is that the
// user belongs to the org.
export const getAIDetails = async ({
  orgSlug,
  projectRef,
  authorization,
}: {
  orgSlug: string
  projectRef?: string
  authorization: string
}): Promise<AIDetails> => {
  const headers = {
    'Content-Type': 'application/json',
    ...(authorization && { Authorization: authorization }),
  }

  const [organizations, project, projectSettings] = await Promise.all([
    getOrganizations({ headers }),
    // Organization membership can be checked without waking the project.
    projectRef
      ? getProjectDetail({ ref: projectRef, skipWake: true }, undefined, headers)
      : undefined,
    projectRef ? getProjectSettings({ projectRef }, undefined, headers) : undefined,
  ])

  const selectedOrg = organizations.find((org) => org.slug === orgSlug)
  const isHighComplianceProject = projectSettings?.is_sensitive ?? undefined

  // `organizations` is the user's own list, so finding the org in it confirms membership. A
  // project must also belong to that org.
  const isInOrg =
    selectedOrg !== undefined &&
    (projectRef === undefined || project?.organization_id === selectedOrg.id)

  if (!isInOrg) {
    return {
      aiOptInLevel: 'disabled',
      orgId: undefined,
      orgSlug: undefined,
      planId: undefined,
      projectRegion: undefined,
      isHighComplianceProject: undefined,
    }
  }

  return {
    aiOptInLevel: getAiOptInLevel(selectedOrg.opt_in_tags),
    orgId: selectedOrg.id,
    orgSlug: selectedOrg.slug,
    planId: selectedOrg.plan.id,
    projectRegion: project?.region,
    isHighComplianceProject,
  }
}
