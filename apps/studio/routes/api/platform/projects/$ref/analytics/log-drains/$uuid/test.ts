import { createFileRoute } from '@tanstack/react-router'

import { createApiHandlers } from '@/lib/api/apiWrapper'
import { getLogflareConfig } from '@/lib/api/self-hosted/logflare'

export const Route = createFileRoute('/api/platform/projects/$ref/analytics/log-drains/$uuid/test')(
  {
    server: {
      handlers: createApiHandlers({
        POST: async ({ params }) => {
          const logflare = getLogflareConfig()
          if (logflare instanceof Response) return logflare

          const upstream = await fetch(logflare.url(`/api/backends/${params.uuid}/test`), {
            method: 'POST',
            headers: logflare.headers,
          })

          if (!upstream.ok) {
            return Response.json(
              { error: { message: 'Failed to test log drain' } },
              { status: 500 }
            )
          }

          return Response.json(await upstream.json())
        },
      }),
    },
  }
)
