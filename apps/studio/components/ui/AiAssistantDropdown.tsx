import { Link } from '@tanstack/react-router'
import { AiAssistantSource } from 'common/telemetry-constants'
import { Chatgpt, Claude } from 'icons'
import { CheckIcon, ChevronDownIcon, CopyIcon } from 'lucide-react'
import { ComponentProps, ReactNode, useEffect, useState } from 'react'
import {
  AiIconAnimation,
  Button,
  cn,
  copyToClipboard,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  SplitButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'
import { useTrack } from '@/lib/telemetry/track'

type TelemetrySource = AiAssistantSource

const EXTERNAL_AI_TOOLS = [
  {
    label: 'Ask ChatGPT',
    url: 'https://chatgpt.com/',
    promptParam: 'q',
    icon: Chatgpt,
    toolId: 'chatgpt' as const,
  },
  {
    label: 'Ask Claude',
    url: 'https://claude.ai/new',
    promptParam: 'q',
    icon: Claude,
    toolId: 'claude' as const,
  },
]

export interface AiAssistantDropdownItem {
  label: string
  icon?: ReactNode
  href?: string
  onClick?: () => void
}

export interface AiAssistantDropdownProps {
  buildPrompt: () => string
  label: string
  iconOnly?: boolean
  onOpenAssistant: () => void
  onCopyPrompt?: () => void
  telemetrySource?: TelemetrySource
  size?: ComponentProps<typeof Button>['size']
  variant?: ComponentProps<typeof Button>['variant']
  disabled?: boolean
  loading?: boolean
  className?: string
  tooltip?: string
  copyLabel?: string
  showExternalAI?: boolean
  additionalDropdownItems?: AiAssistantDropdownItem[]
}

export function AiAssistantDropdown({
  buildPrompt,
  label,
  iconOnly = false,
  onOpenAssistant,
  onCopyPrompt,
  telemetrySource,
  size = 'tiny',
  variant = 'default',
  disabled = false,
  loading = false,
  className,
  tooltip,
  copyLabel = 'Copy prompt',
  showExternalAI = false,
  additionalDropdownItems,
}: AiAssistantDropdownProps) {
  const track = useTrack()
  const [showCopied, setShowCopied] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!showCopied) return
    const timer = setTimeout(() => setShowCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [showCopied])

  const handleCopyPrompt = () => {
    const prompt = buildPrompt()
    copyToClipboard(prompt)
    setShowCopied(true)
    setIsOpen(false)
    onCopyPrompt?.()

    if (telemetrySource) {
      track('ai_prompt_copied', { source: telemetrySource })
    }
  }

  const handleOpenExternalAI = (tool: (typeof EXTERNAL_AI_TOOLS)[number]) => {
    const prompt = buildPrompt()
    window.open(
      `${tool.url}?${tool.promptParam}=${encodeURIComponent(prompt)}`,
      '_blank',
      'noreferrer'
    )

    if (telemetrySource) {
      track('ai_external_tool_clicked', { source: telemetrySource, tool: tool.toolId })
    }
  }

  const handleOpenAssistant = () => {
    onOpenAssistant()

    if (telemetrySource) {
      track('ai_assistant_dropdown_button_clicked', { source: telemetrySource })
    }
  }

  const buttonContent = (
    <SplitButtonGroup className={cn('items-center', iconOnly ? 'gap-0' : 'gap-0')}>
      {/* Main button */}
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={handleOpenAssistant}
        icon={<AiIconAnimation size={iconOnly ? 16 : 14} loading={loading} />}
        className={cn(iconOnly && 'px-1.5', className)}
      >
        {!iconOnly && label}
      </Button>

      {/* Dropdown trigger */}
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label="More actions"
            variant={variant}
            size={size}
            disabled={disabled}
            className="shrink-0 px-1 py-1.25"
            icon={<ChevronDownIcon size={12} />}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={handleCopyPrompt} className="gap-2">
            {showCopied ? <CheckIcon size={14} className="text-primary" /> : <CopyIcon size={14} />}
            {showCopied ? <span>Copied!</span> : copyLabel}
          </DropdownMenuItem>

          {showExternalAI && (
            <>
              <DropdownMenuSeparator />
              {EXTERNAL_AI_TOOLS.map((tool) => (
                <DropdownMenuItem
                  key={tool.url}
                  className="gap-2"
                  onClick={() => handleOpenExternalAI(tool)}
                >
                  <tool.icon size={14} />
                  {tool.label}
                </DropdownMenuItem>
              ))}
            </>
          )}

          {additionalDropdownItems && additionalDropdownItems.length > 0 && (
            <>
              <DropdownMenuSeparator />
              {additionalDropdownItems.map((item, i) => {
                const target = item.href ? splitInternalUrl(item.href) : undefined
                return (
                  <DropdownMenuItem key={i} onClick={item.onClick} className="gap-2">
                    {target ? (
                      isAbsoluteUrl(target.to) ? (
                        <a href={target.to} target="_blank" rel="noreferrer">
                          {item.icon}
                          {item.label}
                        </a>
                      ) : (
                        <Link {...target} target="_blank" rel="noreferrer">
                          {item.icon}
                          {item.label}
                        </Link>
                      )
                    ) : (
                      <>
                        {item.icon}
                        {item.label}
                      </>
                    )}
                  </DropdownMenuItem>
                )
              })}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </SplitButtonGroup>
  )

  // Wrap in tooltip for icon-only mode
  if (iconOnly && tooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="inline-flex">{buttonContent}</div>
        </TooltipTrigger>
        <TooltipContent side="bottom">{tooltip}</TooltipContent>
      </Tooltip>
    )
  }

  return buttonContent
}
