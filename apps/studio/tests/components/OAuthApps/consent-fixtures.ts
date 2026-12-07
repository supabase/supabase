import { http, HttpResponse } from 'msw'

import type { OAuthAppsAuthorizeRequestData } from '@/data/oauth-apps/oauth-apps-authorize-request-query'
import type { OAuthDatabaseAccessReadiness } from '@/data/oauth-apps/oauth-apps-database-access-readiness-query'
import type { OAuthAppsPreflightValidationData } from '@/data/oauth-apps/oauth-apps-preflight-validation-query'
import type { OrgProjectsResponse } from '@/data/projects/org-projects-infinite-query'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { API_URL } from '@/lib/constants'
import { createMockOrganization } from '@/tests/helpers'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import type { Organization } from '@/types'

type ReadinessCheck = (
  ref: string
) => OAuthDatabaseAccessReadiness | Response | Promise<OAuthDatabaseAccessReadiness | Response>

type ConsentFixtureOptions = {
  access?: 'read' | 'write'
  request?: Partial<AuthorizationResponse>
  partner?: boolean
  allProjects?: boolean
  returningPartner?: boolean
  existingProjectRefs?: string[]
  readiness?: Record<string, OAuthDatabaseAccessReadiness>
  check?: ReadinessCheck
}

// The database token scopes are deployed before the generated API scope enum.
type AuthorizationResponse = Omit<OAuthAppsAuthorizeRequestData, 'scopes'> & { scopes: string[] }

export function mockReadiness(check: ReadinessCheck) {
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/oauth/authorizations/:id/projects/:ref/database-access',
    response: async ({ params }) => {
      const result = await check(String(params.ref))
      return result instanceof Response
        ? result
        : HttpResponse.json<OAuthDatabaseAccessReadiness>(result)
    },
  })
}

export function mockConsent({
  access = 'write',
  request,
  partner = false,
  allProjects = false,
  returningPartner = false,
  existingProjectRefs,
  readiness = {},
  check,
}: ConsentFixtureOptions = {}) {
  mswServer.use(
    http.get(`${API_URL}/platform/oauth/authorizations/:id`, () =>
      HttpResponse.json<AuthorizationResponse>({
        allow_partial_grants: false,
        app_id: partner ? 'partner-example' : 'vercel',
        name: partner ? 'Example Partner' : 'Vercel',
        website: 'https://example.com',
        domain: 'example.com',
        redirect_uri: 'https://example.com/callback',
        registration_type: 'manual',
        expires_at: '',
        grant_kind: partner ? 'organization_bound' : 'member_bound',
        project_scoping_mode: !allProjects,
        scopes: partner ? ['projects:read', `database_token_access:${access}`] : ['projects:read'],
        ...request,
      })
    )
  )
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: () =>
      HttpResponse.json<Organization[]>([
        createMockOrganization({ id: 1, slug: 'northwind-traders', name: 'Northwind Traders' }),
      ]),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () =>
      HttpResponse.json<ProjectDetail>({
        id: 1,
        ref: 'northwindcms1',
        name: 'northwind-cms',
        organization_id: 1,
        cloud_provider: '',
        connectionString: '',
        db_host: '',
        high_availability: false,
        inserted_at: '',
        integration_source: '',
        is_branch_enabled: false,
        is_physical_backups_enabled: false,
        region: '',
        restUrl: '',
        status: 'ACTIVE_HEALTHY',
        subscription_id: '',
        updated_at: '',
        dbVersion: '',
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/projects',
    response: () =>
      HttpResponse.json<OrgProjectsResponse>({
        projects: [
          ['northwindstorefront1', 'northwind-storefront'],
          ['northwindcms1', 'northwind-cms'],
          ['fabrikamapi1', 'fabrikam-api'],
          ['fabrikamjobs1', 'fabrikam-jobs'],
          ['northwindreporting1', 'northwind-reporting'],
          ['northwindwarehouse1', 'northwind-warehouse'],
        ].map(([ref, name]) => ({
          cloud_provider: '',
          databases: [],
          inserted_at: '',
          integration_source: null,
          is_branch: false,
          ref,
          name,
          region: '',
          status: 'ACTIVE_HEALTHY',
        })),
        pagination: { count: 6, limit: 96, offset: 0 },
      }),
  })
  // Keep the wire scope strings in the test boundary until API types are regenerated.
  const preflight: Omit<
    OAuthAppsPreflightValidationData,
    'existing_grant' | 'effective_app_settings'
  > & {
    existing_grant: null | {
      grant_id: string
      approved_scopes: string[]
      project_refs: string[]
      approved_at: string
    }
  } = {
    validation_failure: null,
    existing_grant:
      returningPartner || existingProjectRefs
        ? {
            grant_id: 'existing-grant',
            approved_scopes: returningPartner
              ? ['projects:read', 'database_token_access:read']
              : ['projects:read'],
            project_refs: existingProjectRefs ?? ['northwindstorefront1'],
            approved_at: '2026-08-14T09:12:00.000Z',
          }
        : null,
  }
  mswServer.use(
    http.get(`${API_URL}/platform/organizations/:slug/oauth/authorizations/:id/preflight`, () =>
      HttpResponse.json<typeof preflight>(preflight)
    )
  )
  mockReadiness(check ?? ((ref) => readiness[ref] ?? { issues: [], enables_ssl: false }))
}
