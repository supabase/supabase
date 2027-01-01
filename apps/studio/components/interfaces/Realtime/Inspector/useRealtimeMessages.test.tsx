import { waitFor } from '@testing-library/react'
import { ws } from 'msw'
import { expect, test, vi } from 'vitest'

import { type RealtimeConfig, useRealtimeMessages } from './useRealtimeMessages'
import { customRenderHook } from '@/tests/lib/custom-render'
import { mswServer } from '@/tests/lib/msw'
import { mockProjectSettings } from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

test('keeps messages when listening stops and clears them when leaving the channel', async () => {
  mockProjectGrantContext({ ref: 'default' })
  mockProjectSettings()
  const socket = ws.link('wss://default.supabase.co/realtime/v1/websocket')
  const message = { type: 'broadcast', event: 'shipped', payload: { order: 41 } }
  mswServer.use(
    socket.addEventListener('connection', ({ client }) => {
      client.send(JSON.stringify([null, null, 'realtime:orders', 'broadcast', message]))
    })
  )

  let config: RealtimeConfig = {
    enabled: true,
    channelName: 'orders',
    projectRef: 'default',
    logLevel: 'info',
    token: 'test',
    schema: 'public',
    table: '*',
    isChannelPrivate: false,
    filter: undefined,
    bearer: null,
    enableBroadcast: true,
    enablePresence: false,
    enableDbChanges: false,
  }
  const setConfig = vi.fn()
  const { result, rerender } = customRenderHook(() => useRealtimeMessages(config, setConfig))
  await waitFor(() => expect(result.current.logData[0]?.metadata).toEqual(message))

  config = { ...config, enabled: false }
  rerender()
  expect(result.current.logData[0]?.metadata).toEqual(message)

  config = { ...config, channelName: '' }
  rerender()
  expect(result.current.logData).toEqual([])
})
