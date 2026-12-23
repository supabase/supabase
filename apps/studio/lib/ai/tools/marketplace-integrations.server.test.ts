import type { Tool, ToolUIPart } from 'ai'
import { http, HttpResponse, type JsonBodyType } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createTool as createGetDetailsTool } from './get-marketplace-integration-details.server'
import { contract as listContract } from './list-marketplace-integrations'
import { createTool as createListTool } from './list-marketplace-integrations.server'
import { sanitizeContractPart } from './registry'
import type { ToolContext } from './types'
import { getMarketplaceIntegrations } from '@/data/marketplace/integrations-query'
import { API_URL } from '@/lib/constants'
import { mswServer } from '@/tests/lib/msw'

vi.mock('@/data/marketplace/integrations-query', () => ({
  getMarketplaceIntegrations: vi.fn(),
}))

const PROJECT_REF = 'abcdefghijklmnopqrst'
const ORG_SLUG = 'acme'

type PublishedListing = Awaited<ReturnType<typeof getMarketplaceIntegrations>>[number]

const listing = (overrides: Partial<PublishedListing>): PublishedListing =>
  ({
    id: overrides.slug,
    slug: 'listing',
    title: 'Listing',
    description: 'A listing',
    content: '## About',
    partner_id: null,
    partner_name: 'Partner',
    built_by: 'Partner',
    categories: [{ id: 'c1', slug: 'observability', name: 'Observability', description: '' }],
    featured: false,
    review_status: 'approved',
    published_in_marketplace_at: '2026-01-01T00:00:00.000Z',
    installation_identification_method: null,
    oauth_app_id: null,
    secret_key_prefix: null,
    edge_function_secret_name: null,
    documentation_url: 'https://partner.example/docs',
    website_url: 'https://partner.example',
    ...overrides,
  }) as PublishedListing

const LISTINGS = [
  listing({
    slug: 'metrics-co',
    title: 'Metrics Co',
    description: 'Dashboards and alerts for your metrics',
    installation_identification_method: 'integration_status',
  }),
  listing({
    slug: 'mailer',
    title: 'Mailer',
    description: 'Transactional email',
    categories: [{ id: 'c2', slug: 'email', name: 'Email', description: '' }],
    installation_identification_method: 'oauth_authorization',
    oauth_app_id: 'mailer-app',
  }),
  listing({
    slug: 'bigquery-wrapper',
    title: 'BigQuery',
    categories: [
      { id: 'c3', slug: 'foreign-data-wrapper', name: 'Foreign Data Wrapper', description: '' },
    ],
  }),
  listing({ slug: 'preview-only', title: 'Preview Only', review_status: 'preview' }),
]

type SignalResponses = {
  partners?: Response
  oauthApps?: Response
  apiKeys?: Response
  secrets?: Response
  authConfig?: Response
}

const requests: { name: string; authorization: string | null }[] = []

/** Registers the five sources install detection reads, each succeeding with no matches by default. */
function mockInstallSignals(responses: SignalResponses = {}) {
  const respond =
    (name: keyof SignalResponses, fallback: JsonBodyType) =>
    ({ request }: { request: Request }) => {
      requests.push({ name, authorization: request.headers.get('authorization') })
      return responses[name]?.clone() ?? HttpResponse.json(fallback)
    }

  mswServer.use(
    http.get(
      `${API_URL}/platform/integrations/partners/:ref`,
      respond('partners', { integrations: [] })
    ),
    http.get(`${API_URL}/platform/organizations/:slug/oauth/apps`, respond('oauthApps', [])),
    http.get(`${API_URL}/v1/projects/:ref/api-keys`, respond('apiKeys', [])),
    http.get(`${API_URL}/v1/projects/:ref/secrets`, respond('secrets', [])),
    http.get(`${API_URL}/platform/auth/:ref/config`, respond('authConfig', { SMTP_HOST: null }))
  )
}

const ctx: ToolContext = {
  projectRef: PROJECT_REF,
  orgSlug: ORG_SLUG,
  authorization: 'Bearer token',
  aiOptInLevel: 'schema',
  baseUrl: 'https://dashboard.example',
}

async function run<TInput, TOutput>(tool: Tool<TInput, TOutput>, input: TInput) {
  if (!tool.execute) throw new Error('execute is undefined')
  const result = await tool.execute(input, { toolCallId: 'call-1', messages: [], context: {} })
  if (Symbol.asyncIterator in Object(result)) throw new Error('expected a single output')
  return result as TOutput
}

const listIntegrations = (
  toolCtx: ToolContext,
  input: { query?: string; category?: string } = {}
) => run(createListTool(toolCtx), input)

const statusBySlug = (integrations: ReadonlyArray<{ slug: string; install_status: string }>) =>
  Object.fromEntries(integrations.map(({ slug, install_status }) => [slug, install_status]))

describe('ai/tools/marketplace integrations', () => {
  beforeEach(() => {
    requests.length = 0
    vi.mocked(getMarketplaceIntegrations).mockResolvedValue(LISTINGS)
  })

  describe('list_marketplace_integrations', () => {
    it('lists approved listings with install status and dashboard links', async () => {
      mockInstallSignals({
        partners: HttpResponse.json({
          integrations: [{ listing_slug: 'metrics-co', status: 'ready' }],
        }),
      })

      const { integrations, categories } = await listIntegrations(ctx)

      expect(integrations.map(({ slug }) => slug)).toEqual([
        'bigquery-wrapper',
        'mailer',
        'metrics-co',
      ])
      expect(statusBySlug(integrations)).toEqual({
        'bigquery-wrapper': 'unknown',
        'metrics-co': 'installed',
        mailer: 'not_installed',
      })
      expect(integrations.find(({ slug }) => slug === 'bigquery-wrapper')?.dashboard_url).toBe(
        `https://dashboard.example/project/${PROJECT_REF}/integrations/bigquery_wrapper/overview`
      )
      expect(categories.map(({ slug }) => slug)).toContain('email')
      expect(requests).toHaveLength(5)
      expect(requests.every(({ authorization }) => authorization === 'Bearer token')).toBe(true)
    })

    it('filters by search text and category', async () => {
      mockInstallSignals()

      const byQuery = await listIntegrations(ctx, { query: 'EMAIL' })
      expect(byQuery.integrations.map(({ slug }) => slug)).toEqual(['mailer'])

      const byCategory = await listIntegrations(ctx, { category: 'Observability' })
      expect(byCategory.integrations.map(({ slug }) => slug)).toEqual(['metrics-co'])
    })

    it('reports a match on partial data, but not a miss', async () => {
      mockInstallSignals({
        oauthApps: HttpResponse.json([{ app_id: 'mailer-app' }]),
        partners: HttpResponse.json({ message: 'Forbidden' }, { status: 403 }),
      })

      const { integrations } = await listIntegrations(ctx)

      expect(statusBySlug(integrations)).toMatchObject({
        'metrics-co': 'unknown',
        mailer: 'installed',
      })
    })

    it('reads no project data below the schema opt-in level', async () => {
      mockInstallSignals()

      const { integrations } = await listIntegrations({ ...ctx, aiOptInLevel: 'disabled' })

      expect(requests).toEqual([])
      expect(new Set(integrations.map(({ install_status }) => install_status))).toEqual(
        new Set(['unknown'])
      )
    })
  })

  it('withholds install status from the model below the schema level, live and on replay', () => {
    const output = {
      integrations: [
        {
          slug: 'mailer',
          name: 'Mailer',
          summary: 'Transactional email',
          partner: 'Partner',
          built_by: 'Partner',
          categories: ['Email'],
          featured: false,
          kind: 'partner_app' as const,
          install_status: 'installed' as const,
          dashboard_url: null,
          docs_url: null,
          website_url: null,
        },
      ],
      categories: [],
    }
    const part = {
      type: 'tool-list_marketplace_integrations',
      toolCallId: 'call-2',
      state: 'output-available',
      input: {},
      output,
    } as ToolUIPart

    const live = listContract.toModelOutput(output, 'disabled')
    const replayed = sanitizeContractPart(part, 'disabled')?.output

    for (const shown of [live, replayed]) {
      expect(shown).toMatchObject({ integrations: [{ install_status: 'unknown' }] })
    }
    expect(listContract.toModelOutput(output, 'schema')).toEqual(output)
  })

  describe('get_marketplace_integration_details', () => {
    it('returns partner content and lists unknown or unpublished slugs as not found', async () => {
      mockInstallSignals()
      const result = await run(createGetDetailsTool(ctx), {
        slugs: ['mailer', 'preview-only', 'missing'],
      })

      expect(result.integrations).toHaveLength(1)
      expect(result.integrations[0]).toMatchObject({
        slug: 'mailer',
        partner_content: '## About',
        partner_content_truncated: false,
        partner_profile: null,
      })
      expect(result.not_found).toEqual(['preview-only', 'missing'])
    })
  })
})
