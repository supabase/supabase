import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js'

import { redact } from './env.ts'
import { onCleanup } from './names.ts'

/** Leaves a client's channels and closes its socket when the test file ends. */
export function disconnectOnCleanup(what: string, client: SupabaseClient): void {
  onCleanup(`Realtime connection of ${what}`, async () => {
    // Closes the socket too.
    await client.removeAllChannels()
  })
}

export interface JoinResult {
  /** The first status the channel reports, or `no answer`. */
  status: string
  /** What the server said when it refused, with secrets masked. */
  error: string
}

/**
 * Subscribes a channel and returns the first thing that happens to it. Add the
 * channel's listeners before. A refused channel keeps trying to join, so the
 * caller removes it.
 */
export function join(channel: RealtimeChannel, timeoutMs = 15_000): Promise<JoinResult> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ status: 'no answer', error: '' }), timeoutMs)
    channel.subscribe((status, error) => {
      clearTimeout(timer)
      resolve({ status, error: redact(error?.message ?? '') })
    })
  })
}
