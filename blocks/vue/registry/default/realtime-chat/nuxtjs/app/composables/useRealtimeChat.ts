import { ref, watch } from 'vue'

// @ts-ignore
import { createClient } from '@/lib/supabase/client'

interface UseRealtimeChatProps {
  roomName: string
  username: string
}

export interface ChatMessage {
  id: string
  content: string
  user: {
    name: string
  }
  createdAt: string
}

const EVENT_MESSAGE_TYPE = 'message'

export function useRealtimeChat(props: UseRealtimeChatProps) {
  const supabase = createClient()

  const messages = ref<ChatMessage[]>([])
  const isConnected = ref(false)
  let channel: ReturnType<typeof supabase.channel> | null = null

  watch(
    () => props.roomName,
    (roomName, _, onCleanup) => {
      messages.value = []
      isConnected.value = false
      if (!roomName || typeof window === 'undefined') return

      const newChannel = supabase.channel(roomName)
      channel = newChannel
      let active = true

      onCleanup(() => {
        // Ignore callbacks that arrive while the previous channel is leaving.
        active = false
        channel = null
        supabase.removeChannel(newChannel)
      })

      newChannel
        .on('broadcast', { event: EVENT_MESSAGE_TYPE }, (payload: { payload: ChatMessage }) => {
          if (active) messages.value.push(payload.payload)
        })
        .subscribe((status: string) => {
          if (active) isConnected.value = status === 'SUBSCRIBED'
        })
    },
    { immediate: true }
  )

  async function sendMessage(content: string) {
    if (!channel || !isConnected.value) return

    const message: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      user: {
        name: props.username,
      },
      createdAt: new Date().toISOString(),
    }

    // Optimistic update
    messages.value.push(message)

    await channel.send({
      type: 'broadcast',
      event: EVENT_MESSAGE_TYPE,
      payload: message,
    })
  }

  return {
    messages,
    sendMessage,
    isConnected,
  }
}
