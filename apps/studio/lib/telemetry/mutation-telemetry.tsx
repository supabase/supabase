import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { getMutationErrorType } from '@/lib/telemetry/mutation-result'
import { useTrack } from '@/lib/telemetry/track'

function getProjectRef(variables: unknown): string | undefined {
  if (typeof variables !== 'object' || variables === null) return undefined
  for (const key of ['ref', 'projectRef']) {
    const value: unknown = Reflect.get(variables, key)
    if (typeof value === 'string') return value
  }
  return undefined
}

/**
 * Sends `mutation_completed` once for each mutation that opts in with `meta: { telemetry }`.
 * Mount it once, inside the router and the query client provider.
 */
export const MutationTelemetry = () => {
  const queryClient = useQueryClient()
  const track = useTrack()

  useEffect(() => {
    return queryClient.getMutationCache().subscribe((event) => {
      // `failed` fires on every retry, `success` and `error` once when the mutation settles
      if (event.type !== 'updated') return
      const { action, mutation } = event
      if (action.type !== 'success' && action.type !== 'error') return

      const mutationName = mutation.options.meta?.telemetry
      if (mutationName === undefined) return

      // The route may have changed before the request finished, so attribute the event to the
      // project the mutation ran against
      const project = getProjectRef(mutation.state.variables)
      track(
        'mutation_completed',
        {
          mutation: mutationName,
          ...(action.type === 'success'
            ? { result: 'success' }
            : { result: 'error', errorType: getMutationErrorType(action.error) }),
        },
        project === undefined ? undefined : { project }
      )
    })
  }, [queryClient, track])

  return null
}
