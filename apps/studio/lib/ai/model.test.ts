import { openai } from '@ai-sdk/openai'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getModel } from './model'
import { LOGS_REWRITE_MODEL } from './model.utils'

vi.mock('@ai-sdk/openai', () => ({
  openai: vi.fn(() => 'openai-model'),
}))

describe('getModel', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    vi.resetAllMocks()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('returns Luna without an explicit reasoning effort', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'test-key')

    const { modelParams, systemProviderOptions } = await getModel({
      provider: 'openai',
      modelEntry: { id: 'gpt-6-luna' },
    })

    expect(modelParams?.model).toEqual('openai-model')
    expect(openai).toHaveBeenCalledWith('gpt-6-luna')
    expect(modelParams?.providerOptions?.openai?.reasoningEffort).toBeUndefined()
    expect(systemProviderOptions).toBeUndefined()
  })

  it('returns error when OPENAI_API_KEY is not available', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')

    const { error } = await getModel({
      provider: 'openai',
      modelEntry: { id: 'gpt-6-luna' },
    })
    expect(error).toEqual(new Error('OPENAI_API_KEY not available'))
  })

  it('forwards the reasoning effort for logs rewrites', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'test-key')

    const { modelParams } = await getModel({ provider: 'openai', modelEntry: LOGS_REWRITE_MODEL })

    expect(modelParams?.providerOptions?.openai?.reasoningEffort).toBe(
      LOGS_REWRITE_MODEL.reasoningEffort
    )
  })
})
