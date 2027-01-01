import { withSupabase } from 'npm:@supabase/server@^1'
import type { SupabaseClient } from 'npm:@supabase/supabase-js@^2'

type StorageFileApi = ReturnType<SupabaseClient['storage']['from']>
type StorageUploadPromise = ReturnType<StorageFileApi['upload']>

// A small deterministic byte stream, so the example can exercise both
// branches of the tee without depending on an external speech API.
function textStream(text: string) {
  const bytes = new TextEncoder().encode(text)
  const chunkSize = 16

  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        controller.enqueue(bytes.slice(offset, offset + chunkSize))
      }
      controller.close()
    },
  })
}

class MyBackgroundTaskEvent extends Event {
  readonly taskPromise: StorageUploadPromise

  constructor(taskPromise: StorageUploadPromise) {
    super('myBackgroundTask')
    this.taskPromise = taskPromise
  }
}

globalThis.addEventListener('myBackgroundTask', async (event) => {
  const { data, error } = await (event as MyBackgroundTaskEvent).taskPromise
  console.log({ data, error })
})

// Deploy with verify_jwt = false.
export default {
  fetch: withSupabase({ auth: 'secret' }, async (req, ctx) => {
    const url = new URL(req.url)
    const params = new URLSearchParams(url.search)
    const text = params.get('text')

    if (!text) {
      return Response.json({ error: 'Text parameter is required' }, { status: 400 })
    }

    try {
      const stream = textStream(text)

      // Branch stream to Supabase Storage
      const [browserStream, storageStream] = stream.tee()

      // Upload to Supabase Storage
      const storageUploadPromise = ctx.supabaseAdmin.storage
        .from('videos')
        .upload(`text-stream_${Date.now()}.txt`, storageStream, {
          contentType: 'text/plain; charset=utf-8',
        })
      const event = new MyBackgroundTaskEvent(storageUploadPromise)
      globalThis.dispatchEvent(event)

      return new Response(browserStream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
        },
      })
    } catch (error) {
      console.log('error', { error })
      return Response.json(
        { error: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      )
    }
  }),
}
