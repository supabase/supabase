import { createFileRoute } from '@tanstack/react-router'

import { createApiHandlers } from '@/lib/api/apiWrapper'
import { selfHostedSupabaseAdmin as supabase } from '@/lib/api/self-hosted-admin'
import { storageErrorResponse } from '@/lib/api/self-hosted/storage'

export const Route = createFileRoute('/api/platform/storage/$ref/buckets/$id/empty')({
  server: {
    handlers: createApiHandlers({
      POST: async ({ params }) => {
        const { data, error } = await supabase.storage.emptyBucket(params.id)
        if (error) return storageErrorResponse(error)

        return Response.json(data)
      },
    }),
  },
})
