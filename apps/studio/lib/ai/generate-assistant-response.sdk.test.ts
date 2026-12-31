import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test'
import { expect, it, vi } from 'vitest'

it('exports project region on the root trace', async () => {
  const braintrust = await import('braintrust')
  const { setInitialTestState, simulateLoginForTests, useTestBackgroundLogger } =
    braintrust._exportsForTestingOnly
  setInitialTestState()
  await simulateLoginForTests()
  const uploads = useTestBackgroundLogger()
  braintrust.initLogger({
    projectId: '00000000-0000-4000-8000-000000000000',
    projectName: 'test',
  })
  const { generateAssistantResponse } = await import('./generate-assistant-response')
  const result = await generateAssistantResponse({
    model: new MockLanguageModelV4({
      doStream: async () => ({
        stream: convertArrayToReadableStream([
          { type: 'text-start', id: 'text' },
          { type: 'text-delta', id: 'text', delta: 'Hello!' },
          { type: 'text-end', id: 'text' },
          {
            type: 'finish',
            finishReason: { unified: 'stop', raw: undefined },
            usage: {
              inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
              outputTokens: { total: 1, text: 1, reasoning: 0 },
            },
          },
        ]),
      }),
    }),
    messages: [{ id: 'message', role: 'user', parts: [{ type: 'text', text: 'Hi!' }] }],
    tools: {},
    projectRef: 'test-project',
    projectRegion: 'eu-west-1',
    allowTracing: true,
  })
  await result.consumeStream()
  await braintrust.flush()

  expect(await uploads.drain()).toContainEqual(
    expect.objectContaining({
      span_attributes: expect.objectContaining({ name: 'generateAssistantResponse' }),
      metadata: expect.objectContaining({ projectRef: 'test-project', projectRegion: 'eu-west-1' }),
    })
  )
})

it.each(['approval-responded', 'output-available'] as const)(
  'passes the schema access result to the model from %s',
  async (state) => {
    const { generateAssistantResponse } = await import('./generate-assistant-response')
    const { createTool } = await import('./tools/update-opt-in-level.server')
    const model = new MockLanguageModelV4({
      doStream: { stream: convertArrayToReadableStream([]) },
    })
    const tool = createTool({ aiOptInLevel: 'schema' })
    const execute = vi.spyOn(tool, 'execute')
    const output = { levelAfterReview: 'schema', sufficient: true }
    const result = await generateAssistantResponse({
      model,
      projectRef: 'test-project',
      aiOptInLevel: 'schema',
      allowTracing: false,
      tools: { update_opt_in_level: tool },
      messages: [
        { id: 'user', role: 'user', parts: [{ type: 'text', text: 'What tables do I have?' }] },
        {
          id: 'assistant',
          role: 'assistant',
          parts: [
            {
              type: 'tool-update_opt_in_level',
              toolCallId: 'opt-in',
              input: { requiredLevel: 'schema', levelWhenAsked: 'disabled' },
              approval: { id: 'approval', approved: true },
              ...(state === 'output-available' ? { state, output } : { state }),
            },
          ],
        },
      ],
    })
    await result.consumeStream()
    expect(execute).toHaveBeenCalledTimes(state === 'approval-responded' ? 1 : 0)
    expect(model.doStreamCalls[0].prompt.at(-1)).toMatchObject({
      role: 'tool',
      content: [
        { type: 'tool-result', toolCallId: 'opt-in', output: { type: 'json', value: output } },
      ],
    })
  }
)
