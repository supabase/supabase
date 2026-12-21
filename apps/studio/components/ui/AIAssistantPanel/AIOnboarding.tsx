import { MessageSquarePlusIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { CHAT_TEMPLATES, codeSnippetPrompts, ORG_CHAT_TEMPLATES } from './AIAssistant.prompts'
import { ActionCard } from '@/components/layouts/Tabs/ActionCard'
import { useTrack } from '@/lib/telemetry/track'
import type { SqlSnippet } from '@/state/ai-assistant-state'

interface AIOnboardingProps {
  children: ReactNode
  isOrgScope?: boolean
  sqlSnippets?: SqlSnippet[]
  suggestions?: {
    title?: string
    prompts?: { label: string; description: string }[]
  }
  onValueChange: (value: string) => void
  onFocusInput?: () => void
}

export const AIOnboarding = ({
  children,
  isOrgScope = false,
  sqlSnippets,
  suggestions,
  onValueChange,
  onFocusInput,
}: AIOnboardingProps) => {
  const track = useTrack()
  const suggestionPrompts = suggestions?.prompts ?? []
  const hasSuggestions = suggestionPrompts.length > 0
  let templates = isOrgScope ? ORG_CHAT_TEMPLATES : CHAT_TEMPLATES
  let suggestionSource: 'default' | 'sql_snippet' | 'contextual' = 'default'

  if (hasSuggestions) {
    suggestionSource = 'contextual'
    templates = suggestionPrompts.map((suggestion) => ({
      title: suggestion.label,
      icon: MessageSquarePlusIcon,
      initialMessage: suggestion.description,
    }))
  } else if (sqlSnippets && sqlSnippets.length > 0) {
    suggestionSource = 'sql_snippet'
    templates = codeSnippetPrompts.map((prompt) => ({
      title: prompt.title,
      icon: prompt.icon,
      initialMessage: prompt.prompt,
    }))
  }

  return (
    <div className="@container flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-8">
      <div className="m-auto w-full max-w-2xl">
        <div className="mb-6 text-center">
          <h2 className="heading-section">
            {isOrgScope ? 'Chat about your organization' : 'Chat with your project'}
          </h2>
        </div>

        {children}

        <section className="mt-8 flex flex-col gap-y-3">
          {hasSuggestions && suggestions?.title && (
            <h3 className="text-sm font-medium text-foreground">{suggestions.title}</h3>
          )}
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
            {templates.map((template) => (
              <button
                key={template.title}
                type="button"
                tabIndex={0}
                className="rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  track('assistant_suggestion_clicked', {
                    suggestionSource,
                    // Contextual suggestions come from the page that opened the chat, so only
                    // the titles of the built-in templates are sent.
                    ...(suggestionSource !== 'contextual' && { suggestion: template.title }),
                  })
                  onValueChange(template.initialMessage)
                  onFocusInput?.()
                }}
              >
                <ActionCard
                  icon={<template.icon className="h-4 w-4 text-foreground" strokeWidth={1.5} />}
                  title={template.title}
                  bgColor="bg-brand-400"
                />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
