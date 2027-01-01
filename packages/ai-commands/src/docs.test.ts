import { createClient } from '@supabase/supabase-js'
import type OpenAI from 'openai'
import { afterEach, expect, it, vi } from 'vitest'

import { clippy } from './docs'
import { QUESTION_TOO_LONG } from './docs-limits'
import { UserError } from './errors'
import { getChatRequestTokenCount, getMaxTokenCount, truncateToTokenCount } from './tokenizer'

afterEach(() => vi.unstubAllGlobals())

interface CompletionRequest {
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]
  model: string
  max_completion_tokens: number
}

function setup(
  sections: { content: string; path: string }[] = [
    { content: 'Storage documentation', path: '/guides/storage' },
  ]
) {
  const openai = {
    apiKey: 'test',
    moderations: { create: async () => ({ results: [{ flagged: false, categories: {} }] }) },
    embeddings: { create: async () => ({ data: [{ embedding: [1, 2, 3] }] }) },
  }
  const search = vi.fn<typeof fetch>(async () =>
    Response.json(sections.map(({ content, path }) => ({ content, page: { path } })))
  )
  const supabase = createClient('https://example.com', 'test', { global: { fetch: search } })
  return { openai, supabase, search }
}

function stubCompletion(stream = 'data: streamed answer\n\n') {
  const requests: CompletionRequest[] = []
  const fetch = vi.fn(async (_url: string, init: RequestInit) => {
    requests.push(JSON.parse(String(init.body)))
    return new Response(stream)
  })
  vi.stubGlobal('fetch', fetch)
  return { requests, fetch }
}

function expectWithinBudget({ messages, model, max_completion_tokens }: CompletionRequest) {
  expect(getChatRequestTokenCount(messages, model) + max_completion_tokens).toBeLessThanOrEqual(
    getMaxTokenCount(model)
  )
}

// getInitialMessages() places the documentation right after the system prompt.
function documentationOf({ messages }: CompletionRequest) {
  return String(messages[1].content)
}

it('streams an answer using the question and matching documentation', async () => {
  const { openai, supabase } = setup()
  const { requests, fetch } = stubCompletion()

  const response = await clippy(openai, supabase, [
    { role: 'user', content: 'How do I upload a file?' },
  ])

  expect(fetch).toHaveBeenCalledOnce()
  expect(requests[0].messages.at(-1)).toEqual({ role: 'user', content: 'How do I upload a file?' })
  expect(documentationOf(requests[0])).toContain('Storage documentation')
  expect(await response.text()).toBe('data: streamed answer\n\n')
})

it('accepts a question of exactly 10000 characters and still sends documentation', async () => {
  const { openai, supabase } = setup()
  const { requests, fetch } = stubCompletion()
  const question = 'a'.repeat(10_000)

  await clippy(openai, supabase, [{ role: 'user', content: question }])

  expect(fetch).toHaveBeenCalledOnce()
  expect(requests[0].messages.at(-1)).toEqual({ role: 'user', content: question })
  expect(documentationOf(requests[0])).toContain('Storage documentation')
  expectWithinBudget(requests[0])
})

it('rejects a question of 10001 characters before calling any paid service', async () => {
  const { openai, supabase, search } = setup()
  const moderate = vi.spyOn(openai.moderations, 'create')
  const embed = vi.spyOn(openai.embeddings, 'create')
  const { fetch } = stubCompletion()

  const error = await clippy(openai, supabase, [
    { role: 'user', content: 'a'.repeat(10_001) },
  ]).catch((error: unknown) => error)

  expect(error).toBeInstanceOf(UserError)
  expect(error).toMatchObject({ message: QUESTION_TOO_LONG })
  expect(moderate).not.toHaveBeenCalled()
  expect(embed).not.toHaveBeenCalled()
  expect(search).not.toHaveBeenCalled()
  expect(fetch).not.toHaveBeenCalled()
})

it('keeps the entire latest question when the history exceeds the budget', async () => {
  const { openai, supabase } = setup([{ content: 'Storage '.repeat(730), path: '/guides/storage' }])
  const { requests, fetch } = stubCompletion()
  const question = 'Why did this fail? ' + 'log '.repeat(1550) + 'StorageApiError: 403'

  await clippy(openai, supabase, [
    { role: 'user', content: 'Earlier question' },
    { role: 'assistant', content: 'Earlier answer '.repeat(500) },
    { role: 'user', content: question },
  ])

  expect(fetch).toHaveBeenCalledOnce()
  expect(requests[0].messages.at(-1)).toEqual({ role: 'user', content: question })
  expect(documentationOf(requests[0])).toContain('[Source 1: /guides/storage]\nStorage')
  expectWithinBudget(requests[0])
})

it('includes a documentation section that fits even when the question is long', async () => {
  const longSection = 'long '.repeat(1200)
  const shortSection = 'Short storage section'
  const { openai, supabase } = setup([
    { content: longSection, path: '/guides/storage/long' },
    { content: shortSection, path: '/guides/storage/short' },
  ])
  const { requests, fetch } = stubCompletion()
  const question = 'Why did this fail? ' + 'log '.repeat(1500) + 'StorageApiError: 403'

  await clippy(openai, supabase, [{ role: 'user', content: question }])

  expect(fetch).toHaveBeenCalledOnce()
  expect(requests[0].messages.at(-1)).toEqual({ role: 'user', content: question })
  expect(documentationOf(requests[0])).toContain('[Source 1: /guides/storage/short]')
  expect(documentationOf(requests[0])).toContain(shortSection)
  expect(documentationOf(requests[0])).not.toContain('/guides/storage/long')
  expectWithinBudget(requests[0])
})

it('keeps an excerpt of the top result when no section fits at the question limit', async () => {
  const section = 'Storage bucket policies '.repeat(400)
  const { openai, supabase } = setup([
    { content: section, path: '/guides/storage/policies' },
    { content: 'Other documentation '.repeat(400), path: '/guides/other' },
  ])
  const { requests } = stubCompletion()
  await clippy(openai, supabase, [{ role: 'user', content: 'a'.repeat(10_000) }])

  const docs = documentationOf(requests[0])
  expect(docs).toContain('[Source 1: /guides/storage/policies]\nStorage bucket policies')
  expect(docs).not.toContain(section.trim())
  expect(docs).not.toContain('/guides/other')
  expectWithinBudget(requests[0])
})

it('keeps complete emoji at the documentation cutoff and drops a split surrogate pair', () => {
  expect(truncateToTokenCount('abc📦def', 1)).toBe('abc')
  expect(truncateToTokenCount('ab📦def', 1)).toBe('ab📦')
})
