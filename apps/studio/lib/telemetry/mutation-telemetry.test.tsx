import {
  MutationObserver,
  QueryClient,
  QueryClientProvider,
  type MutationObserverOptions,
} from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { MutationTelemetry } from './mutation-telemetry'
import { PlatformError, UnclassifiedApiError } from '@/lib/errors/studio-errors'

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }))
vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => mockTrack }))

function setup() {
  const queryClient = new QueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <MutationTelemetry />
    </QueryClientProvider>
  )
  const run = (options: MutationObserverOptions<unknown, Error, unknown>, variables?: unknown) =>
    new MutationObserver(queryClient, options).mutate(variables).catch(() => {})
  return { run }
}

describe('MutationTelemetry', () => {
  beforeEach(() => {
    mockTrack.mockClear()
  })

  it('tracks a successful mutation against the project in its variables', async () => {
    const { run } = setup()

    await run(
      { mutationFn: async () => 'ok', meta: { telemetry: 'api_key_create' } },
      { projectRef: 'project-a', name: 'a user-chosen name' }
    )

    expect(mockTrack).toHaveBeenCalledOnce()
    expect(mockTrack).toHaveBeenCalledWith(
      'mutation_completed',
      { mutation: 'api_key_create', result: 'success' },
      { project: 'project-a' }
    )
  })

  it('tracks a failed mutation with its error category and never its message', async () => {
    const { run } = setup()

    await run(
      {
        mutationFn: async () => {
          throw new UnclassifiedApiError({ reason: 'forbidden', code: 403, message: 'secret' })
        },
        meta: { telemetry: 'project_update' },
      },
      { ref: 'project-b' }
    )

    expect(mockTrack).toHaveBeenCalledOnce()
    expect(mockTrack).toHaveBeenCalledWith(
      'mutation_completed',
      { mutation: 'project_update', result: 'error', errorType: 'permission' },
      { project: 'project-b' }
    )
  })

  it('tracks once after retries, not once per failed attempt', async () => {
    const { run } = setup()
    const mutationFn = vi.fn().mockRejectedValue(new PlatformError({ code: 500 }))

    await run({ mutationFn, retry: 2, retryDelay: 0, meta: { telemetry: 'project_pause' } })

    expect(mutationFn).toHaveBeenCalledTimes(3)
    expect(mockTrack).toHaveBeenCalledOnce()
    expect(mockTrack).toHaveBeenCalledWith(
      'mutation_completed',
      { mutation: 'project_pause', result: 'error', errorType: 'server' },
      undefined
    )
  })

  it('tracks nothing for a mutation without telemetry meta', async () => {
    const { run } = setup()

    await run({ mutationFn: async () => 'ok' }, { ref: 'project-c' })
    await run({
      mutationFn: async () => {
        throw new Error('boom')
      },
    })

    expect(mockTrack).not.toHaveBeenCalled()
  })
})
