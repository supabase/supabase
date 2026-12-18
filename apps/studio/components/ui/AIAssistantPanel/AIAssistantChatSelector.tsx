import { CheckIcon, EditIcon, HistoryIcon, PlusIcon, TrashIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import {
  Button,
  cn,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  Input,
  isImeComposing,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
} from 'ui'

import { ShortcutTooltip } from '../ShortcutTooltip'
import { useTrack } from '@/lib/telemetry/track'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

interface AIAssistantChatSelectorProps {
  disabled?: boolean
  shortcutsEnabled?: boolean
}

export const AIAssistantChatSelector = ({
  disabled = false,
  shortcutsEnabled = true,
}: AIAssistantChatSelectorProps) => {
  const snap = useAiAssistantStateSnapshot()
  const track = useTrack()

  const [chatSelectorOpen, setChatSelectorOpen] = useState(false)
  const [editingChatId, setEditingChatId] = useState<string | null>(null)
  const [editingChatName, setEditingChatName] = useState('')

  const chats = Object.entries(snap.chats)

  const handleOpenChange = (open: boolean) => {
    if (open && !chatSelectorOpen) {
      track('assistant_chat_action_clicked', { action: 'history_opened' })
    }
    setChatSelectorOpen(open)
  }

  useShortcut(SHORTCUT_IDS.AI_ASSISTANT_TOGGLE_HISTORY, () => handleOpenChange(!chatSelectorOpen), {
    enabled: shortcutsEnabled,
  })

  const handleSelectChat = (id: string) => {
    track('assistant_chat_action_clicked', { action: 'history_selected' })
    snap.selectChat(id)
    setChatSelectorOpen(false)
  }

  const handleNewChat = () => {
    track('assistant_chat_action_clicked', { action: 'new_chat' })
    snap.newChat()
    setChatSelectorOpen(false)
  }

  const handleDeleteChat = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    track('assistant_chat_action_clicked', { action: 'delete' })
    snap.deleteChat(id)
  }

  const handleStartEditChat = (id: string, name: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setEditingChatId(id)
    setEditingChatName(name)
  }

  const handleSaveEditChat = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const newName = editingChatName.trim()
    if (editingChatId && newName) {
      if (newName !== snap.chats[editingChatId]?.name) {
        track('assistant_chat_action_clicked', { action: 'rename' })
      }
      snap.renameChat(editingChatId, newName)
      setEditingChatId(null)
      setEditingChatName('')
    }
  }

  const handleCancelEditChat = (e?: React.MouseEvent | React.FocusEvent) => {
    if (e) e.stopPropagation()
    setEditingChatId(null)
    setEditingChatName('')
  }

  const handleInputBlur = (e: React.FocusEvent) => {
    e.stopPropagation()
    const relatedTarget = e.relatedTarget as HTMLElement | null
    const isSaveOrCancelButton = relatedTarget?.closest('button')

    if (!isSaveOrCancelButton && editingChatId && editingChatName.trim()) {
      handleSaveEditChat()
    } else if (!isSaveOrCancelButton) {
      handleCancelEditChat(e)
    }
  }

  return (
    <Popover open={chatSelectorOpen} onOpenChange={handleOpenChange}>
      <ShortcutTooltip
        side="bottom"
        label="History"
        shortcutId={SHORTCUT_IDS.AI_ASSISTANT_TOGGLE_HISTORY}
      >
        <PopoverTrigger asChild>
          <Button
            aria-label="History"
            variant="text"
            size="tiny"
            className="h-7 w-7 p-0"
            icon={<HistoryIcon />}
          />
        </PopoverTrigger>
      </ShortcutTooltip>
      <PopoverContent className="w-[250px] p-0" align="end">
        <Command>
          <CommandInput className="text-xs" placeholder="Search chats..." />
          <CommandList>
            <CommandEmpty>No chats found.</CommandEmpty>
            <CommandGroup>
              <ScrollArea className={chats.length > 4 ? 'h-40' : ''}>
                {/* @ts-ignore */}
                {chats.map(([id, chat]) => (
                  <CommandItem
                    key={id}
                    value={id}
                    onSelect={() => handleSelectChat(id)}
                    className="flex items-center justify-between gap-2 py-1 w-full overflow-hidden group"
                    keywords={!!chat.name ? [chat.name] : undefined}
                    disabled={disabled}
                  >
                    <div className="flex items-center w-full flex-1 min-w-0">
                      {editingChatId === id ? (
                        <div className="flex items-center gap-2 w-full">
                          <Input
                            value={editingChatName}
                            onChange={(e) => setEditingChatName(e.target.value)}
                            autoFocus
                            size="tiny"
                            className="flex-1 w-full"
                            onClick={(e) => e.stopPropagation()}
                            onBlur={handleInputBlur}
                            onKeyDown={(e) => {
                              // the IME's Enter and Escape stay out of the SQL editor's window shortcuts
                              if (isImeComposing(e)) {
                                e.stopPropagation()
                                return
                              }
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                e.stopPropagation()
                                handleSaveEditChat()
                              } else if (e.key === 'Escape') {
                                e.preventDefault()
                                e.stopPropagation()
                                handleCancelEditChat()
                              }
                            }}
                          />
                          <div className="flex items-center gap-0">
                            <Button
                              aria-label="Save chat name"
                              variant="text"
                              size="tiny"
                              icon={<CheckIcon size={14} />}
                              onClick={(e) => handleSaveEditChat(e)}
                              className="h-7 w-7"
                            />
                            <Button
                              aria-label="Cancel edit chat"
                              variant="text"
                              size="tiny"
                              icon={<XIcon size={14} />}
                              onClick={(e) => handleCancelEditChat(e)}
                              className="h-7 w-7"
                            />
                          </div>
                        </div>
                      ) : (
                        <>
                          <CheckIcon
                            className={cn(
                              'mr-2 h-4 w-4 shrink-0',
                              snap.activeChatId === id ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                          <span className="truncate flex-1 w-0">{chat.name}</span>
                        </>
                      )}
                    </div>
                    {editingChatId !== id && (
                      <div className="flex items-center gap-x-0 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          aria-label="Edit chat name"
                          variant="text"
                          size="tiny"
                          icon={<EditIcon size={14} />}
                          onClick={(e) => handleStartEditChat(id, chat.name, e)}
                          className="h-6 w-6"
                        />
                        {chats.length > 1 && (
                          <Button
                            aria-label="Delete chat"
                            variant="text"
                            size="tiny"
                            icon={<TrashIcon size={14} />}
                            onClick={(e) => handleDeleteChat(id, e)}
                            className="h-6 w-6"
                          />
                        )}
                      </div>
                    )}
                  </CommandItem>
                ))}
              </ScrollArea>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem
                className="cursor-pointer w-full gap-x-2"
                onSelect={handleNewChat}
                onClick={handleNewChat}
                disabled={disabled}
              >
                <PlusIcon size={14} strokeWidth={1.5} />
                <span>Start a new chat</span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup className="px-2 py-1.5">
              <p className="text-xs text-foreground-lighter">
                Chat history is saved to this browser and isn't synced across devices.
              </p>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
