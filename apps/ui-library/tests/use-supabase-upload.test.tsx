import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import {
  useSupabaseUpload,
  type UseSupabaseUploadOptions,
} from '@/registry/default/blocks/dropzone/hooks/use-supabase-upload'

const { upload, from } = vi.hoisted(() => {
  const upload = vi.fn()
  return { upload, from: vi.fn((_bucket: string) => ({ upload })) }
})

vi.mock('@/registry/default/clients/nextjs/lib/supabase/client', () => ({
  createClient: () => ({ storage: { from } }),
}))

let root: ReturnType<typeof createRoot>
let state: ReturnType<typeof useSupabaseUpload>

function Uploader(options: UseSupabaseUploadOptions) {
  state = useSupabaseUpload(options)
  return null
}

function file(name: string, contents = 'image') {
  return Object.assign(new File([contents], name, { type: 'image/png' }), { errors: [] })
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root = createRoot(document.createElement('div'))
  from.mockClear()
  upload.mockReset().mockResolvedValue({ error: null })
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

it('uploads each failed or newly added file once after a partial failure', async () => {
  const failed = file('failed.png')
  const saved = file('saved.png')
  const added = file('added.png')
  upload.mockResolvedValueOnce({ error: { message: 'Upload failed' } })

  await act(async () => root.render(<Uploader bucketName="images" maxFiles={3} />))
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
})

it('skips an uploaded file when adding another after a successful batch', async () => {
  const saved = file('a.png')
  const added = file('b.png')
  await act(async () => root.render(<Uploader bucketName="images" maxFiles={3} />))
  await act(async () => state.setFiles([saved]))
  await act(async () => state.onUpload())
  expect(state.isSuccess).toBe(true)

  await act(async () => state.setFiles([saved, added]))
  expect(state.isSuccess).toBe(false)
  upload.mockClear()
  await act(async () => state.onUpload())
  expect(upload.mock.calls.map(([name]) => name)).toEqual([added.name])
  expect(state.isSuccess).toBe(true)
})

it('retries a failed replacement even when the original file had the same name', async () => {
  const original = file('a.png')
  const replacement = file('a.png', 'new contents')
  const added = file('b.png')
  await act(async () => root.render(<Uploader bucketName="images" maxFiles={3} upsert />))
  await act(async () => state.setFiles([original]))
  await act(async () => state.onUpload())
  expect(state.isSuccess).toBe(true)

  await act(async () => state.setFiles([replacement, added]))
  upload.mockResolvedValueOnce({ error: { message: 'Transient error' } })
  await act(async () => state.onUpload())
  expect(state.errors).toEqual([{ name: replacement.name, message: 'Transient error' }])

  upload.mockClear()
  await act(async () => state.onUpload())
  expect(upload).toHaveBeenCalledTimes(1)
  expect(upload.mock.calls[0][1]).toBe(replacement)
  expect(state.errors).toEqual([])
  expect(state.isSuccess).toBe(true)
})

it('starts a new batch when the selection is cleared and the same file is reselected', async () => {
  const selected = file('a.png')
  await act(async () => root.render(<Uploader bucketName="images" />))
  await act(async () => state.setFiles([selected]))
  await act(async () => state.onUpload())
  await act(async () => state.setFiles([]))
  await act(async () => state.setFiles([selected]))
  expect(state.isSuccess).toBe(false)
  await act(async () => state.onUpload())
  expect(upload).toHaveBeenCalledTimes(2)
})

it('uploads the same file again when the folder or bucket changes', async () => {
  await act(async () => root.render(<Uploader bucketName="images" path="first" />))
  await act(async () => state.setFiles([file('a.png')]))
  await act(async () => state.onUpload())
  await act(async () => root.render(<Uploader bucketName="images" path="second" />))
  expect(state.isSuccess).toBe(false)
  await act(async () => state.onUpload())
  await act(async () => root.render(<Uploader bucketName="archive" path="second" />))
  expect(state.isSuccess).toBe(false)
  await act(async () => state.onUpload())
  expect(from.mock.calls.map(([bucket]) => bucket)).toEqual(['images', 'images', 'archive'])
  expect(upload.mock.calls.map(([name]) => name)).toEqual([
    'first/a.png',
    'second/a.png',
    'second/a.png',
  ])
})

it('remembers a successful file temporarily removed during a failed retry', async () => {
  const saved = file('a.png')
  const failed = file('b.png')
  await act(async () => root.render(<Uploader bucketName="images" maxFiles={2} />))
  await act(async () => state.setFiles([saved, failed]))
  upload
    .mockResolvedValueOnce({ error: null })
    .mockResolvedValueOnce({ error: { message: 'Transient' } })
  await act(async () => state.onUpload())

  await act(async () => state.setFiles([failed]))
  upload.mockResolvedValueOnce({ error: { message: 'Still failing' } })
  await act(async () => state.onUpload())
  expect(state.errors).toEqual([{ name: failed.name, message: 'Still failing' }])

  await act(async () => state.setFiles([saved, failed]))
  upload.mockClear()
  await act(async () => state.onUpload())
  expect(upload.mock.calls.map(([name]) => name)).toEqual([failed.name])
  expect(state.isSuccess).toBe(true)
})

it('ignores a late upload after a newer destination has succeeded', async () => {
  let finish!: (result: { error: { message: string } }) => void
  upload.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve
    })
  )
  await act(async () => root.render(<Uploader bucketName="images" />))
  await act(async () => state.setFiles([file('a.png')]))
  let pending!: Promise<void>
  await act(async () => {
    pending = state.onUpload()
  })

  await act(async () => root.render(<Uploader bucketName="archive" />))
  await act(async () => state.onUpload())
  expect(state.isSuccess).toBe(true)
  await act(async () => {
    finish({ error: { message: 'Old failure' } })
    await pending
  })
  expect(state.successes).toEqual(['a.png'])
  expect(state.errors).toEqual([])
  expect(state.isSuccess).toBe(true)
})
