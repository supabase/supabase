import { createFileRoute } from '@tanstack/react-router'

import { createApiHandlers } from '@/lib/api/apiWrapper'

export const Route = createFileRoute('/api/platform/projects/$ref/api/rest')({
  server: {
    handlers: createApiHandlers({
      GET: async () => {
        const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/`, {
          method: 'GET',
          headers: {
            apikey: process.env.SUPABASE_SERVICE_KEY!,
          },
        })
        if (response.ok) {
          const data = await response.json()

          return Response.json(data)
        }

        const errorBody = await response.json().catch(() => null)
        return Response.json(
          errorBody && typeof errorBody === 'object'
            ? errorBody
            : { error: { message: response.statusText || 'Internal Server Error' } },
          { status: response.status || 500 }
        )
      },
      HEAD: () => new Response(null),
    }),
  },
})
