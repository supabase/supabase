import { createFileRoute } from '@tanstack/react-router'

import { parseJsonBody } from '@/lib/api/apiHelpers'
import { createApiHandlers } from '@/lib/api/apiWrapper'
import { selfHostedSupabaseAdmin as supabase } from '@/lib/api/self-hosted-admin'
import {
  getStoragePublicOrigin,
  missingStoragePublicUrlResponse,
  remapStoragePublicUrl,
  storageErrorResponse,
} from '@/lib/api/self-hosted/storage'

export const Route = createFileRoute('/api/platform/storage/$ref/buckets/$id/objects/sign-multi')({
  server: {
    handlers: createApiHandlers({
      POST: async ({ request, params }) => {
        const { path, expiresIn = 60 * 60 * 24 } = await parseJsonBody<{
          path: string[]
          expiresIn?: number
        }>(request)

        const publicOrigin = getStoragePublicOrigin()
        if (!publicOrigin) return missingStoragePublicUrlResponse()

        const { data, error } = await supabase.storage
          .from(params.id)
          .createSignedUrls(path, expiresIn)

        if (error) return storageErrorResponse(error)

        const remapped = (data ?? []).map((item) => {
          if (!item.signedUrl) return item
          return { ...item, signedUrl: remapStoragePublicUrl(item.signedUrl, publicOrigin) }
        })

        return Response.json(remapped, { status: 201 })
      },
    }),
  },
})
