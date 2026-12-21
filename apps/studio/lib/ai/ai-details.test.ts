import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getAIDetails } from './ai-details'

vi.mock('@/data/organizations/organizations-query', () => ({
  getOrganizations: vi.fn(),
}))

vi.mock('@/data/projects/project-detail-query', () => ({
  getProjectDetail: vi.fn(),
}))

vi.mock('@/data/config/project-settings-v2-query', () => ({
  getProjectSettings: vi.fn(),
}))

vi.mock('@/hooks/misc/useOrgOptedIntoAi', () => ({
  getAiOptInLevel: vi.fn(),
}))

const AUTH = 'Bearer token'
const HEADERS = { 'Content-Type': 'application/json', Authorization: AUTH }
const ORG_SLUG = 'test-org'
const PROJECT_REF = 'test-project'

describe('getAIDetails', () => {
  let mockGetOrganizations: ReturnType<typeof vi.fn>
  let mockGetProjectDetail: ReturnType<typeof vi.fn>
  let mockGetProjectSettings: ReturnType<typeof vi.fn>
  let mockGetAiOptInLevel: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    const orgsQuery = await import('@/data/organizations/organizations-query')
    const projectQuery = await import('@/data/projects/project-detail-query')
    const settingsQuery = await import('@/data/config/project-settings-v2-query')
    const aiHook = await import('@/hooks/misc/useOrgOptedIntoAi')

    mockGetOrganizations = vi.mocked(orgsQuery.getOrganizations)
    mockGetProjectDetail = vi.mocked(projectQuery.getProjectDetail)
    mockGetProjectSettings = vi.mocked(settingsQuery.getProjectSettings)
    mockGetAiOptInLevel = vi.mocked(aiHook.getAiOptInLevel)

    mockGetOrganizations.mockResolvedValue([
      { id: 1, slug: ORG_SLUG, plan: { id: 'pro' }, opt_in_tags: [] },
    ])
    mockGetProjectDetail.mockResolvedValue({
      ref: PROJECT_REF,
      region: 'us-east-1',
      organization_id: 1,
    })
    mockGetProjectSettings.mockResolvedValue({ is_sensitive: false })
    mockGetAiOptInLevel.mockReturnValue('schema')
  })

  it('returns the resolved posture when the project belongs to the org', async () => {
    const result = await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(result).toEqual({
      aiOptInLevel: 'schema',
      orgId: 1,
      orgSlug: ORG_SLUG,
      planId: 'pro',
      projectRegion: 'us-east-1',
      isHighComplianceProject: false,
    })
  })

  it.each(['eu-west-1', undefined])(
    'validates the project/org pair with region %s',
    async (region) => {
      mockGetProjectDetail.mockResolvedValue({
        ref: PROJECT_REF,
        region,
        organization_id: 1,
      })

      const result = await getAIDetails({
        orgSlug: ORG_SLUG,
        projectRef: PROJECT_REF,
        authorization: AUTH,
      })

      expect(result.orgId).toBe(1)
      expect(result.projectRegion).toBe(region)
    }
  )

  it('flags a High Compliance project', async () => {
    mockGetProjectSettings.mockResolvedValue({ is_sensitive: true })

    const result = await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(result.isHighComplianceProject).toBe(true)
  })

  it('calls getAiOptInLevel with the matched org opt_in_tags', async () => {
    const opt_in_tags = ['AI_SQL_GENERATOR_OPT_IN']
    mockGetOrganizations.mockResolvedValue([
      { id: 1, slug: ORG_SLUG, plan: { id: 'pro' }, opt_in_tags },
    ])

    await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(mockGetAiOptInLevel).toHaveBeenCalledWith(opt_in_tags)
  })

  it('finds the correct org when multiple orgs are returned', async () => {
    mockGetOrganizations.mockResolvedValue([
      { id: 1, slug: 'org-1', plan: { id: 'free' }, opt_in_tags: [] },
      { id: 2, slug: ORG_SLUG, plan: { id: 'pro' }, opt_in_tags: [] },
    ])
    mockGetProjectDetail.mockResolvedValue({
      ref: PROJECT_REF,
      region: 'us-east-1',
      organization_id: 2,
    })

    const result = await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(result.orgId).toBe(2)
    expect(result.planId).toBe('pro')
  })

  it('forwards authorization headers to all fetches', async () => {
    await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(mockGetOrganizations).toHaveBeenCalledWith({ headers: HEADERS })
    expect(mockGetProjectDetail).toHaveBeenCalledWith(
      { ref: PROJECT_REF, skipWake: true },
      undefined,
      HEADERS
    )
    expect(mockGetProjectSettings).toHaveBeenCalledWith(
      { projectRef: PROJECT_REF },
      undefined,
      HEADERS
    )
  })

  describe('when the project does not belong to the org', () => {
    beforeEach(() => {
      mockGetOrganizations.mockResolvedValue([
        {
          id: 1,
          slug: ORG_SLUG,
          plan: { id: 'pro' },
          opt_in_tags: ['AI_SQL_GENERATOR_OPT_IN'],
        },
        { id: 2, slug: 'other-org', plan: { id: 'free' }, opt_in_tags: [] },
      ])
      mockGetProjectDetail.mockResolvedValue({
        ref: PROJECT_REF,
        region: 'us-east-1',
        organization_id: 2,
      })
      mockGetAiOptInLevel.mockReturnValue('schema_and_log_and_data')
    })

    it('falls back to the most restrictive posture', async () => {
      const result = await getAIDetails({
        orgSlug: ORG_SLUG,
        projectRef: PROJECT_REF,
        authorization: AUTH,
      })

      expect(result.orgId).toBeUndefined()
      expect(result.projectRegion).toBeUndefined()
      expect(result.aiOptInLevel).toBe('disabled')
      expect(result.orgSlug).toBeUndefined()
      expect(result.planId).toBeUndefined()
    })
  })

  it('falls back to the most restrictive posture when the org slug matches no org', async () => {
    mockGetOrganizations.mockResolvedValue([])

    const result = await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(result.aiOptInLevel).toBe('disabled')
    expect(result.orgId).toBeUndefined()
    expect(result.orgSlug).toBeUndefined()
  })

  it('falls back to the most restrictive posture when project detail is unavailable', async () => {
    mockGetProjectDetail.mockResolvedValue(undefined)

    const result = await getAIDetails({
      orgSlug: ORG_SLUG,
      projectRef: PROJECT_REF,
      authorization: AUTH,
    })

    expect(result.aiOptInLevel).toBe('disabled')
    expect(result.orgId).toBeUndefined()
  })

  describe('without a project (org-scoped chat)', () => {
    it('resolves the posture for an org the user belongs to, without reading a project', async () => {
      const result = await getAIDetails({ orgSlug: ORG_SLUG, authorization: AUTH })

      expect(result).toEqual({
        aiOptInLevel: 'schema',
        orgId: 1,
        orgSlug: ORG_SLUG,
        planId: 'pro',
        projectRegion: undefined,
        isHighComplianceProject: undefined,
      })
      expect(mockGetProjectDetail).not.toHaveBeenCalled()
      expect(mockGetProjectSettings).not.toHaveBeenCalled()
    })

    it('falls back to the most restrictive posture when the user is not in the org', async () => {
      mockGetOrganizations.mockResolvedValue([
        { id: 2, slug: 'someone-elses-org', plan: { id: 'pro' }, opt_in_tags: [] },
      ])

      const result = await getAIDetails({ orgSlug: ORG_SLUG, authorization: AUTH })

      expect(result.aiOptInLevel).toBe('disabled')
      expect(result.orgId).toBeUndefined()
      expect(result.orgSlug).toBeUndefined()
      expect(result.planId).toBeUndefined()
    })

    it('does not treat an empty project ref as an org-scoped request', async () => {
      const result = await getAIDetails({ orgSlug: ORG_SLUG, projectRef: '', authorization: AUTH })

      expect(result.aiOptInLevel).toBe('disabled')
      expect(result.orgId).toBeUndefined()
    })
  })
})
