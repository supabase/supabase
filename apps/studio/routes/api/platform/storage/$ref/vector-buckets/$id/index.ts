import { createFileRoute } from '@tanstack/react-router'

import { createApiHandlers } from '@/lib/api/apiWrapper'
import { selfHostedSupabaseAdmin as supabase } from '@/lib/api/self-hosted-admin'
import { storageErrorResponse } from '@/lib/api/self-hosted/storage'

export const Route = createFileRoute('/api/platform/storage/$ref/vector-buckets/$id/')({
  server: {
    handlers: createApiHandlers({
      GET: async ({ params }) => {
        const { data, error } = await supabase.storage.vectors.getBucket(params.id)
        if (error) return storageErrorResponse(error)
        return Response.json(data.vectorBucket)
      },
      DELETE: async ({ params }) => {
        const { data, error } = await supabase.storage.vectors.deleteBucket(params.id)
        if (error) return storageErrorResponse(error)
        return Response.json(data)
      },
    }),
  },
})
