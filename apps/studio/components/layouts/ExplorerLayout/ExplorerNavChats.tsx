import { useLocation, useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { ExplorerNavResourceWrapper } from './ExplorerLayout.constants'
import { ExplorerNavItem } from './ExplorerNavItem'
import { useExplorerDeleteItem } from './ExplorerProvider'
import { useProjectRef } from '@/hooks/misc/routeParams'
import type { ChatSession } from '@/state/ai-assistant-state'
import { useAiAssistantChatList } from '@/state/ai-assistant-state'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

const getVisibleChats = (chats: ChatSession[], search: string): ChatSession[] => {
  const normalizedSearch = search.trim().toLowerCase()

  return chats
    .filter((chat) => !chat.supportMetadata?.isSupportChat)
    .filter((chat) => !normalizedSearch || chat.name.toLowerCase().includes(normalizedSearch))
    .sort((a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0))
}

export const ExplorerNavChats = () => {
  const [search, setSearch] = useState('')
  const pathname = useLocation({ select: (location) => location.pathname })
  const ref = useProjectRef()
  const id = useParams({ strict: false, shouldThrow: false, select: (p) => p?.id })
  const chatList = useAiAssistantChatList()
  const tabs = useTabsStateSnapshot()
  const { onSelectDelete } = useExplorerDeleteItem()

  const chats = getVisibleChats(chatList, search)

  return (
    <ExplorerNavResourceWrapper type="chat" search={search} setSearch={setSearch}>
      <div className="flex flex-1 flex-col gap-px overflow-y-auto p-3">
        {chats.length === 0 ? (
          <p className="px-2 py-2 text-xs text-foreground-lighter">
            {search ? 'No chats found' : 'No chats created yet'}
          </p>
        ) : (
          chats.map((chat) => {
            const isActive = pathname.includes('/explorer/chat/') && id === chat.id

            return (
              <ExplorerNavItem
                type="chat"
                key={chat.id}
                name={chat.name}
                isActive={isActive}
                href={`/project/${ref}/explorer/chat/${chat.id}`}
                onDoubleClick={() => tabs.makeTabPermanent(createTabId('chat', { id: chat.id }))}
                onSelectDelete={() =>
                  onSelectDelete({ id: chat.id, type: 'chat', name: chat.name })
                }
              />
            )
          })
        )}
      </div>
      <section className="flex shrink-0 flex-col gap-3 border-t border-default p-3">
        <p className="text-xs text-foreground-lighter">
          Chat history is saved to this browser and isn't synced across devices.
        </p>
      </section>
    </ExplorerNavResourceWrapper>
  )
}
