import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'

import { useSupabaseUpload } from '@/registry/default/blocks/dropzone/hooks/use-supabase-upload'

const upload = vi.hoisted(() => vi.fn())

vi.mock('@/registry/default/clients/nextjs/lib/supabase/client', () => ({
  createClient: () => ({ storage: { from: () => ({ upload }) } }),
}))

it('uploads each failed or newly added file once after a partial failure', async () => {
  const stored = new Set<string>()
  upload.mockReset()
  upload.mockResolvedValueOnce({ error: { message: 'Upload failed' } })
  upload.mockImplementation(async (name: string, _file: File, { upsert }: { upsert: boolean }) => {
    if (!upsert && stored.has(name)) return { error: { message: 'Already exists' } }
    stored.add(name)
    return { error: null }
  })

  const root = createRoot(document.createElement('div'))
  let state!: ReturnType<typeof useSupabaseUpload>
  function Uploader() {
    state = useSupabaseUpload({ bucketName: 'images', maxFiles: 3 })
    return null
  }
  const [failed, saved, added] = ['failed.png', 'saved.png', 'added.png'].map((name) =>
    Object.assign(new File(['image'], name, { type: 'image/png' }), { errors: [] })
  )

  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  try {
    await act(async () => root.render(<Uploader />))
    await act(async () => state.setFiles([failed, saved]))
    await act(async () => state.onUpload())
    expect(state.errors).toEqual([{ name: failed.name, message: 'Upload failed' }])
    expect(state.successes).toEqual([saved.name])

    await act(async () => state.setFiles([failed, saved, added]))
    upload.mockClear()
    await act(async () => state.onUpload())
    expect(upload.mock.calls.map(([name]) => name)).toEqual([failed.name, added.name])
    expect(state.errors).toEqual([])
    expect(state.isSuccess).toBe(true)
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})
