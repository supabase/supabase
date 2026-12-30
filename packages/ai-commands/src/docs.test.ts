import { createClient } from '@supabase/supabase-js'
import { afterEach, expect, it, vi } from 'vitest'

import { clippy } from './docs'
import { QUESTION_TOO_LONG_ERROR_CODE, UserError } from './errors'
import { getChatRequestTokenCount, getMaxTokenCount } from './tokenizer'

afterEach(() => vi.unstubAllGlobals())

const MAX_COMPLETION_TOKEN_COUNT = 2048

function createOpenAI() {
  return {
    apiKey: 'test',
    moderations: {
      create: vi.fn(async () => ({ results: [{ flagged: false, categories: {} }] })),
    },
    embeddings: { create: vi.fn(async () => ({ data: [{ embedding: [1, 2, 3] }] })) },
  }
}

// ten sections of about 140 tokens each, close to the 1,500-token docs budget
function createSupabase() {
  const pageSections = Array.from({ length: 10 }, (_, index) => ({
    content: `Storage documentation section ${index}. ${'Upload files to a bucket. '.repeat(21)}`,
    page: { path: `/guides/storage/${index}` },
  }))
  return createClient('https://example.com', 'test', {
    global: { fetch: async () => Response.json(pageSections) },
  })
}

// captures the messages that would be sent to the model
function stubCompletion() {
  const requests: { messages: { role: string; content: string }[] }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      requests.push(JSON.parse(String(init.body)))
      return new Response('data: streamed answer\n\n')
    })
  )
  return requests
}

function getRequestTokenCount(messages: { role: string; content: string }[]) {
  return (
    getChatRequestTokenCount(
      messages as Parameters<typeof getChatRequestTokenCount>[0],
      'gpt-6-luna'
    ) + MAX_COMPLETION_TOKEN_COUNT
  )
}

// about 6,200 characters, like the question with a pasted log in the bug report
const longQuestion = `What does this error mean? Here is the log: ${'INFO [upload-avatar] step=resize status=ok '.repeat(140)}ERROR StorageApiError: new row violates row-level security policy`

it('streams an answer using the question and matching documentation', async () => {
  const openai = {
    apiKey: 'test',
    moderations: { create: async () => ({ results: [{ flagged: false, categories: {} }] }) },
    embeddings: { create: async () => ({ data: [{ embedding: [1, 2, 3] }] }) },
  }
  const supabase = createClient('https://example.com', 'test', {
    global: {
      fetch: async () =>
        Response.json([{ content: 'Storage documentation', page: { path: '/guides/storage' } }]),
    },
  })
  const fetch = vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body))
    expect(body.messages.at(-1).content).toBe('How do I upload a file?')
    expect(
      body.messages.some((message: { content: string }) =>
        message.content.includes('Storage documentation')
      )
    ).toBe(true)
    return new Response('data: streamed answer\n\n')
  })
  vi.stubGlobal('fetch', fetch)

  const response = await clippy(openai, supabase, [
    { role: 'user', content: 'How do I upload a file?' },
  ])

  expect(await response.text()).toBe('data: streamed answer\n\n')
  expect(fetch).toHaveBeenCalledOnce()
})

it('keeps the question and adds fewer docs when the question is long', async () => {
  const requests = stubCompletion()

  await clippy(createOpenAI(), createSupabase(), [{ role: 'user', content: longQuestion }])

  const [{ messages }] = requests
  expect(messages.at(-1)).toEqual({ role: 'user', content: longQuestion })
  expect(getRequestTokenCount(messages)).toBeLessThan(getMaxTokenCount('gpt-6-luna'))

  // a short question gets more of the matching docs than the long one
  const docs = messages.find(({ content }) =>
    content.includes('Here is the Supabase documentation')
  )
  const longQuestionSectionCount = docs?.content.match(/\[Source \d+:/g)?.length ?? 0

  await clippy(createOpenAI(), createSupabase(), [
    { role: 'user', content: 'How do I upload a file?' },
  ])
  const shortQuestionDocs = requests[1].messages.find(({ content }) =>
    content.includes('Here is the Supabase documentation')
  )
  expect(longQuestionSectionCount).toBeLessThan(
    shortQuestionDocs?.content.match(/\[Source \d+:/g)?.length ?? 0
  )
})

it('drops earlier messages but keeps the question when the conversation is long', async () => {
  const requests = stubCompletion()

  await clippy(createOpenAI(), createSupabase(), [
    { role: 'user', content: 'How do I upload a file?' },
    { role: 'assistant', content: 'Use the upload method. '.repeat(150) },
    { role: 'user', content: longQuestion },
  ])

  const [{ messages }] = requests
  expect(messages.at(-1)).toEqual({ role: 'user', content: longQuestion })
  expect(messages.some(({ content }) => content === 'How do I upload a file?')).toBe(false)
  expect(getRequestTokenCount(messages)).toBeLessThan(getMaxTokenCount('gpt-6-luna'))
})

it('rejects a question that does not fit before making any OpenAI call', async () => {
  const openai = createOpenAI()
  const requests = stubCompletion()

  const error = await clippy(openai, createSupabase(), [
    { role: 'user', content: 'x'.repeat(20_000) },
  ]).catch((error: unknown) => error)

  expect(error).toBeInstanceOf(UserError)
  expect((error as UserError).data).toEqual({ code: QUESTION_TOO_LONG_ERROR_CODE })
  expect(openai.moderations.create).not.toHaveBeenCalled()
  expect(openai.embeddings.create).not.toHaveBeenCalled()
  expect(requests).toHaveLength(0)
})
