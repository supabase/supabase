import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { useForm } from 'react-hook-form'
import { Form } from 'ui'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { type WebhookFormValues } from './EditHookPanel.constants'
import { FormContents } from './FormContents'
import { apiKeysKeys } from '@/data/api-keys/keys'
import { edgeFunctionsKeys } from '@/data/edge-functions/keys'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type ApiKeyResponse = components['schemas']['ApiKeyResponse_Output']
type FunctionResponse = components['schemas']['FunctionResponse_Output']
type LegacyAPIKeysStatus = components['schemas']['LegacyApiKeysResponse_Output']

vi.mock('common', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('common')
  return { ...actual, useIsLoggedIn: () => true, useParams: () => ({ ref: 'default' }) }
})

const FormContentsHarness = () => {
  const form = useForm<WebhookFormValues>({
    defaultValues: {
      name: 'test-hook',
      table_id: '',
      http_method: 'POST',
      timeout_ms: 1000,
      events: ['INSERT'],
      function_type: 'supabase_function',
      http_url: 'https://default.supabase.co/functions/v1/hello',
      httpHeaders: [{ id: 'content-type', name: 'Content-type', value: 'application/json' }],
      httpParameters: [],
    },
  })

  return (
    <Form {...form}>
      <FormContents form={form} />
    </Form>
  )
}

const renderForm = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  customRender(<FormContentsHarness />, { profileContext: createMockProfileContext(), queryClient })
  return queryClient
}

const mockLegacyKeysStatus = (
  response: () => HttpResponse<LegacyAPIKeysStatus> | Promise<HttpResponse<LegacyAPIKeysStatus>>
) => addAPIMock({ method: 'get', path: '/v1/projects/:ref/api-keys/legacy', response })

describe('FormContents legacy service_role key', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/api-keys',
      response: () =>
        HttpResponse.json<ApiKeyResponse[]>([
          { type: 'legacy', name: 'service_role', api_key: 'legacy-jwt', id: 'service-role-id' },
        ]),
    })
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/functions',
      response: () =>
        HttpResponse.json<FunctionResponse[]>([
          {
            id: 'function-id',
            slug: 'hello',
            name: 'hello',
            status: 'ACTIVE',
            version: 1,
            created_at: 0,
            updated_at: 0,
            verify_jwt: true,
          },
        ]),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json([]),
    })
  })

  it('adds the key for functions that verify JWTs when legacy API keys are enabled', async () => {
    mockLegacyKeysStatus(() => HttpResponse.json({ enabled: true }))

    renderForm()

    expect(await screen.findByDisplayValue('Bearer legacy-jwt')).toBeVisible()
  })

  it('does not add the key when legacy API keys are disabled', async () => {
    const statusResponse = Promise.withResolvers<HttpResponse<LegacyAPIKeysStatus>>()
    mockLegacyKeysStatus(() => statusResponse.promise)

    const queryClient = renderForm()

    // Everything else has loaded, but the status is still unknown
    await waitFor(() => {
      expect(queryClient.getQueryData(apiKeysKeys.list('default', true))).toBeDefined()
      expect(queryClient.getQueryData(edgeFunctionsKeys.list('default'))).toBeDefined()
      expect(queryClient.isFetching({ queryKey: apiKeysKeys.status('default') })).toBe(1)
    })
    expect(screen.queryByDisplayValue('Bearer legacy-jwt')).not.toBeInTheDocument()

    statusResponse.resolve(HttpResponse.json({ enabled: false }))
    await waitFor(() =>
      expect(queryClient.getQueryData(apiKeysKeys.status('default'))).toEqual({ enabled: false })
    )
    expect(screen.getByDisplayValue('Content-type')).toBeVisible()
    expect(screen.queryByDisplayValue('Bearer legacy-jwt')).not.toBeInTheDocument()
  })

  it('adds the key when the legacy API keys status cannot be loaded', async () => {
    mockLegacyKeysStatus(() => new HttpResponse(null, { status: 500 }))

    renderForm()

    expect(await screen.findByDisplayValue('Bearer legacy-jwt')).toBeVisible()
  })
})
