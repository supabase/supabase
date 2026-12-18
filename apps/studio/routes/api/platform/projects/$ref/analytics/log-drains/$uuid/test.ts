import { createFileRoute } from '@tanstack/react-router'

import { parseJsonBody } from '@/lib/api/apiHelpers'
import { createApiHandlers } from '@/lib/api/apiWrapper'
import { getLogflareConfig } from '@/lib/api/self-hosted/logflare'

export const Route = createFileRoute('/api/platform/projects/$ref/analytics/log-drains/$uuid/test')(
  {
    server: {
      handlers: createApiHandlers({
        POST: async ({ request, params }) => {
          const logflare = getLogflareConfig()
          if (logflare instanceof Response) return logflare

          // An edited config is merged over the saved one by Logflare, which saves nothing.
          const { config } = await parseJsonBody<{ config?: unknown }>(request)
          const upstream = await fetch(logflare.url(`/api/backends/${params.uuid}/test`), {
            method: 'POST',
            body: config === undefined ? undefined : JSON.stringify({ config }),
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
