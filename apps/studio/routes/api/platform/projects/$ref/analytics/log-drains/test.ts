import { createFileRoute } from '@tanstack/react-router'

import { parseJsonBody } from '@/lib/api/apiHelpers'
import { createApiHandlers } from '@/lib/api/apiWrapper'
import { getLogflareConfig } from '@/lib/api/self-hosted/logflare'

export const Route = createFileRoute('/api/platform/projects/$ref/analytics/log-drains/test')({
  server: {
    handlers: createApiHandlers({
      POST: async ({ request }) => {
        const logflare = getLogflareConfig()
        if (logflare instanceof Response) return logflare

        const { type, config } = await parseJsonBody<{ type?: unknown; config?: unknown }>(request)

        const upstream = await fetch(logflare.url('/api/backends/test'), {
          method: 'POST',
          body: JSON.stringify({ type, config }),
          headers: logflare.headers,
        })

        if (!upstream.ok) {
          return Response.json({ error: { message: 'Failed to test log drain' } }, { status: 500 })
        }

        return Response.json(await upstream.json())
      },
    }),
  },
})
