import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'

import { useRealtimeChat } from '@/registry/default/blocks/realtime-chat/hooks/use-realtime-chat'

const createClient = vi.hoisted(() => vi.fn())

vi.mock('@/registry/default/clients/nextjs/lib/supabase/client', () => ({ createClient }))

function Chat({ roomName }: { roomName: string }) {
  useRealtimeChat({ roomName, username: 'reader' })
  return null
}

it('keeps the subscription across rerenders and cleans up on room change and unmount', async () => {
  const events: string[] = []
  // The React SPA registry replaces this import with a factory that returns a fresh client.
  createClient.mockImplementation(() => ({
    channel: (roomName: string) => ({
      roomName,
      on: vi.fn().mockReturnThis(),
      subscribe() {
        // Bound the render loop if storing the channel triggers another subscription.
        if (events.length >= 4) throw new Error('Repeated chat subscriptions')
        events.push(`subscribe ${roomName}`)
      },
    }),
    removeChannel: ({ roomName }: { roomName: string }) => events.push(`remove ${roomName}`),
  }))

  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const root = createRoot(document.createElement('div'))
  const render = (roomName: string) => act(async () => root.render(<Chat roomName={roomName} />))

  try {
    await render('first')
    await render('first')
    expect(events).toEqual(['subscribe first'])
    expect(createClient).toHaveBeenCalledTimes(1)

    await render('second')
    expect(events).toEqual(['subscribe first', 'remove first', 'subscribe second'])
    expect(createClient).toHaveBeenCalledTimes(1)
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }

  expect(events).toEqual(['subscribe first', 'remove first', 'subscribe second', 'remove second'])
})
