import { MutationObserver, type MutationObserverOptions } from '@tanstack/react-query'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { waitFor } from '@testing-library/react'
import { consentState } from 'common/consent-state'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import { getMutationErrorType, MutationTelemetry } from './mutation-telemetry'
import { getQueryClient } from '@/data/query-client'
import {
  ConnectionTimeoutError,
  MalformedResponseError,
  NetworkUnreachableError,
  PlatformError,
  RequestAbortedError,
  StudioSqlError,
  SupavisorSessionPoolError,
  UnclassifiedApiError,
  UnexpectedError,
  UserSqlError,
} from '@/lib/errors/studio-errors'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { renderRoute } from '@/tests/lib/route-render'

type RecordedTelemetryRequest = {
  action: string
  groups: Record<string, string>
  custom_properties: Record<string, unknown>
}

let telemetryRequests: RecordedTelemetryRequest[]

async function setup() {
  const queryClient = getQueryClient()
  queryClient.clear()
  await renderRoute(
    createRoute({
      getParentRoute: () => createRootRoute(),
      path: '/',
      component: MutationTelemetry,
    }),
    { routeId: '/project/$ref/', url: '/project/page-ref', queryClient }
  )

  const run = (options: MutationObserverOptions<unknown, Error, unknown>, variables?: unknown) =>
    new MutationObserver(queryClient, options).mutate(variables).catch(() => {})

  const settledRequests = async () => {
    await run({ mutationFn: async () => 'ok', meta: { telemetry: 'project_transfer' } })
    await waitFor(() =>
      expect(telemetryRequests.at(-1)?.custom_properties.resourceAction).toBe('project_transfer')
    )
    return telemetryRequests.slice(0, -1)
  }

  return { run, settledRequests }
}

describe('MutationTelemetry', () => {
  beforeEach(() => {
    const previousConsent = consentState.hasConsented
    consentState.hasConsented = true
    onTestFinished(() => {
      consentState.hasConsented = previousConsent
    })

    telemetryRequests = []
    addAPIMock({
      method: 'post',
      path: '/platform/telemetry/event',
      response: async ({ request }) => {
        telemetryRequests.push((await request.json()) as RecordedTelemetryRequest)
        return HttpResponse.json<Record<string, never>>({}, { status: 201 })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
    })
  })

  it('sends a success against the project in its variables, with the action resource type', async () => {
    const { run, settledRequests } = await setup()

    await run(
      { mutationFn: async () => 'ok', meta: { telemetry: 'api_key_create' } },
      { projectRef: 'project-a', name: 'a user-chosen name' }
    )

    expect(await settledRequests()).toEqual([
      expect.objectContaining({
        action: 'resource_action_completed',
        groups: { project: 'project-a' },
        custom_properties: {
          resourceAction: 'api_key_create',
          result: 'success',
          feature_area: 'other',
          resource_type: 'key',
          entry_source: 'other',
        },
      }),
    ])
  })

  it('sends an error category and never the error message', async () => {
    const { run, settledRequests } = await setup()

    await run(
      {
        mutationFn: async () => {
          throw new UnclassifiedApiError({ reason: 'forbidden', code: 403, message: 'secret' })
        },
        meta: { telemetry: 'project_update' },
      },
      { ref: 'project-b' }
    )

    const requests = await settledRequests()
    expect(requests).toEqual([
      expect.objectContaining({
        groups: { project: 'project-b' },
        custom_properties: expect.objectContaining({
          resourceAction: 'project_update',
          result: 'error',
          errorType: 'permission',
        }),
      }),
    ])
    expect(JSON.stringify(requests)).not.toContain('secret')
  })

  it('sends the request result when the hook callback throws after a success', async () => {
    const { run, settledRequests } = await setup()

    await run({
      mutationFn: async () => 'ok',
      onSuccess: () => {
        throw new Error('callback bug')
      },
      meta: { telemetry: 'replica_restart' },
    })

    expect(await settledRequests()).toEqual([
      expect.objectContaining({
        custom_properties: expect.objectContaining({
          resourceAction: 'replica_restart',
          result: 'success',
        }),
      }),
    ])
  })

  it('sends once after retries, not once per failed attempt', async () => {
    const { run, settledRequests } = await setup()
    const mutationFn = vi.fn().mockRejectedValue(new PlatformError({ code: 500 }))

    await run({ mutationFn, retry: 2, retryDelay: 0, meta: { telemetry: 'project_pause' } })

    expect(mutationFn).toHaveBeenCalledTimes(3)
    expect(await settledRequests()).toEqual([
      expect.objectContaining({
        custom_properties: expect.objectContaining({
          resourceAction: 'project_pause',
          result: 'error',
          errorType: 'server',
        }),
      }),
    ])
  })

  it('sends nothing for a mutation without telemetry meta', async () => {
    const { run, settledRequests } = await setup()

    await run({ mutationFn: async () => 'ok' }, { ref: 'project-c' })
    await run({
      mutationFn: async () => {
        throw new Error('boom')
      },
    })

    expect(await settledRequests()).toEqual([])
  })
})

describe('getMutationErrorType', () => {
  it.each([
    ['unauthorized', new UnclassifiedApiError({ reason: 'unauthorized', code: 401 }), 'permission'],
    ['forbidden', new UnclassifiedApiError({ reason: 'forbidden', code: 403 }), 'permission'],
    ['client_error', new UnclassifiedApiError({ reason: 'client_error', code: 400 }), 'validation'],
    ['user_input', new StudioSqlError({ reason: 'user_input' }), 'validation'],
    ['user_sql', new UserSqlError(), 'validation'],
    ['not_found', new UnclassifiedApiError({ reason: 'not_found', code: 404 }), 'not_found'],
    [
      'rate_limited',
      new UnclassifiedApiError({ reason: 'rate_limited', code: 429 }),
      'rate_limited',
    ],
    ['connection_timeout', new ConnectionTimeoutError(), 'timeout'],
    ['network_unreachable', new NetworkUnreachableError(), 'network'],
    ['offline', new NetworkUnreachableError({ reason: 'offline' }), 'network'],
    ['request_aborted', new RequestAbortedError(), 'network'],
    ['server_error', new PlatformError({ code: 500 }), 'server'],
    ['empty_body', new MalformedResponseError(), 'server'],
    ['session_pool_limit', new SupavisorSessionPoolError(), 'server'],
    ['studio_sql', new StudioSqlError(), 'unknown'],
    ['unexpected', new UnexpectedError(), 'unknown'],
  ] as const)('maps the %s reason to %s', (_reason, error, expected) => {
    expect(getMutationErrorType(error)).toBe(expected)
  })

  it.each([
    ['a plain Error', new Error('relation "billing_internal" does not exist')],
    ['a string', 'boom'],
    ['undefined', undefined],
    ['an object with an unknown tag', { _tag: 'SomethingElse', reason: 'unauthorized' }],
  ])('maps %s to unknown', (_, error) => {
    expect(getMutationErrorType(error)).toBe('unknown')
  })
})
