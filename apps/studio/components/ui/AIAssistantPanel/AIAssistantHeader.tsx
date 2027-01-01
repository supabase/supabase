import {
  ClipboardIcon,
  EditIcon,
  MaximizeIcon,
  MessageCirclePlusIcon,
  MoreVerticalIcon,
  SettingsIcon,
  XIcon,
} from 'lucide-react'
import { KeyboardEvent, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  cn,
  copyToClipboard,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  isImeComposing,
} from 'ui'

import { ButtonTooltip } from '../ButtonTooltip'
import { ShortcutPills, ShortcutTooltip } from '../ShortcutTooltip'
import { AIAssistantChatSelector } from './AIAssistantChatSelector'
import { AIAssistantMetadataWarning } from './AIAssistantMetadataWarning'
import { useIsExplorerEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { useCreateChat } from '@/components/interfaces/Explorer/hooks'
import { useTrack } from '@/lib/telemetry/track'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { SHORTCUT_DEFINITIONS, SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

interface AIAssistantHeaderProps {
  isChatLoading: boolean
  shortcutsEnabled?: boolean
  onNewChat: () => void
  onCloseAssistant: () => void
  showMetadataWarning: boolean
  updatedOptInSinceMCP: boolean
  aiOptInLevel: 'disabled' | 'schema' | 'full' | string | undefined
}

export const AIAssistantHeader = ({
  isChatLoading,
  shortcutsEnabled = true,
  onNewChat,
  onCloseAssistant,
  showMetadataWarning,
  updatedOptInSinceMCP,
  aiOptInLevel,
}: AIAssistantHeaderProps) => {
  const { openChat } = useCreateChat()
  const snap = useAiAssistantStateSnapshot()
  const { isMaximised, toggleMaximise } = useSidebarManagerSnapshot()
  const isExplorerEnabled = useIsExplorerEnabled()
  const track = useTrack()

  const [value, setValue] = useState(snap.activeChat?.name)
  const [isEditingName, setIsEditingName] = useState(false)
  const [isOptInModalOpen, setIsOptInModalOpen] = useState(false)

  const maximiseLabel = isExplorerEnabled
    ? 'Open in Explorer'
    : isMaximised
      ? 'Minimize'
      : 'Maximize'

  const onSelectMaximise = () => {
    if (isExplorerEnabled) {
      handleOpenInExplorer()
    } else {
      track('assistant_chat_action_clicked', { action: isMaximised ? 'minimize' : 'maximize' })
      toggleMaximise()
    }
  }

  const handleOpenInExplorer = () => {
    if (!snap.activeChatId) return
    track('assistant_chat_action_clicked', { action: 'open_in_explorer' })
    openChat(snap.activeChatId)
    onCloseAssistant()
  }

  const handleCopyChatId = () => {
    track('assistant_chat_action_clicked', { action: 'copy_chat_id' })
    copyToClipboard(snap.activeChatId ?? '', () => {
      toast.success(`Copied chat ID for ${snap.activeChat?.name}`)
    })
  }

  const handleSaveName = () => {
    const newName = value?.trim()
    if (snap.activeChatId && newName) {
      if (newName !== snap.activeChat?.name) {
        track('assistant_chat_action_clicked', { action: 'rename' })
      }
      snap.renameChat(snap.activeChatId, newName)
    }
    setIsEditingName(false)
  }

  const handleKeyDownInput = (e: KeyboardEvent<HTMLInputElement>) => {
    // the IME's Enter and Escape stay out of the SQL editor's window shortcuts
    if (isImeComposing(e)) {
      e.stopPropagation()
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      setIsEditingName(false)
      setValue(snap.activeChat?.name)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      handleSaveName()
    }
  }

  const handleBlurInput = () => {
    if (isEditingName) handleSaveName()
  }

  useShortcut(SHORTCUT_IDS.AI_ASSISTANT_COPY_CHAT_ID, handleCopyChatId, {
    enabled: shortcutsEnabled && !isChatLoading,
  })

  const handleOpenPermissionSettings = () => {
    track('assistant_chat_action_clicked', { action: 'permission_settings' })
    setIsOptInModalOpen(true)
  }

  useShortcut(SHORTCUT_IDS.AI_ASSISTANT_OPEN_PERMISSIONS, handleOpenPermissionSettings, {
    enabled: shortcutsEnabled && !isChatLoading,
  })

  useShortcut(SHORTCUT_IDS.AI_ASSISTANT_MAXIMIZE, onSelectMaximise, {
    enabled: shortcutsEnabled && !isChatLoading,
  })

  return (
    <div className="z-30 sticky top-0">
      <div className="border-b border-b-muted flex items-center bg-card gap-x-4 px-3 min-h-(--header-height)">
        <div className="text-sm flex-1 min-w-0 flex items-center gap-x-1">
          {isEditingName ? (
            <Input
              autoFocus
              value={value}
              size="tiny"
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDownInput}
              onBlur={handleBlurInput}
            />
          ) : (
            <Button
              variant="text"
              className="group min-w-0"
              iconRight={<EditIcon className="transition opacity-0 group-hover:opacity-100" />}
              onClick={() => {
                setValue(snap.activeChat?.name)
                setIsEditingName(true)
              }}
            >
              {snap.activeChat?.name}
            </Button>
          )}
        </div>

        <div className="flex items-center gap-x-4 shrink-0">
          <div className="flex items-center">
            <AIAssistantChatSelector shortcutsEnabled={shortcutsEnabled} />

            <ShortcutTooltip
              side="bottom"
              label="New chat"
              shortcutId={SHORTCUT_IDS.AI_ASSISTANT_NEW_CHAT}
            >
              <Button
                variant="text"
                aria-label="New chat"
                size="tiny"
                icon={<MessageCirclePlusIcon />}
                onClick={onNewChat}
                className="h-7 w-7 p-0"
              />
            </ShortcutTooltip>

            <ShortcutTooltip
              side="bottom"
              label={maximiseLabel}
              shortcutId={SHORTCUT_IDS.AI_ASSISTANT_MAXIMIZE}
            >
              <Button
                variant="text"
                aria-label={maximiseLabel}
                size="tiny"
                icon={<MaximizeIcon />}
                onClick={onSelectMaximise}
                className={cn('h-7 w-7 p-0', !isExplorerEnabled && 'hidden md:flex')}
              />
            </ShortcutTooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <ButtonTooltip
                  variant="text"
                  size="tiny"
                  icon={<MoreVerticalIcon />}
                  className="h-7 w-7 p-0"
                  disabled={isChatLoading}
                  tooltip={{ content: { side: 'bottom', text: 'More options' } }}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuItem className="justify-between" onClick={handleCopyChatId}>
                  <div className="flex items-center gap-x-2">
                    <ClipboardIcon size={14} />
                    <span>Copy chat ID</span>
                  </div>
                  <ShortcutPills
                    sequence={SHORTCUT_DEFINITIONS[SHORTCUT_IDS.AI_ASSISTANT_COPY_CHAT_ID].sequence}
                  />
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="justify-between"
                  onClick={handleOpenPermissionSettings}
                >
                  <div className="flex items-center gap-x-2">
                    <SettingsIcon size={14} />
                    <span>Permission settings</span>
                  </div>
                  <ShortcutPills
                    sequence={
                      SHORTCUT_DEFINITIONS[SHORTCUT_IDS.AI_ASSISTANT_OPEN_PERMISSIONS].sequence
                    }
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <ShortcutTooltip
              side="bottom"
              label="Close assistant"
              shortcutId={SHORTCUT_IDS.AI_ASSISTANT_TOGGLE}
            >
              <Button
                aria-label="Close Assistant"
                variant="text"
                className="w-7 h-7"
                onClick={onCloseAssistant}
                icon={<XIcon strokeWidth={1.5} />}
              />
            </ShortcutTooltip>
          </div>
        </div>
      </div>

      <AIAssistantMetadataWarning
        visible={isOptInModalOpen}
        onVisibleChange={setIsOptInModalOpen}
        showMetadataWarning={showMetadataWarning}
        updatedOptInSinceMCP={updatedOptInSinceMCP}
        aiOptInLevel={aiOptInLevel}
      />
    </div>
  )
}
