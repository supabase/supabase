import { useParams } from '@tanstack/react-router'
import { Loader2Icon, NotebookTextIcon, SquareCodeIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { cn } from 'ui'

import { isSqlStatement } from './ExplorerHomeTab.utils'
import { ExplorerOnboarding } from './ExplorerOnboarding'
import { useCreateChat, useCreateNotebook, useCreateQuery } from './hooks'
import { NOTEBOOK_TEMPLATES } from './templates'
import { useExplorerPreferences } from '@/components/interfaces/Account/Preferences/useExplorerPreferences'
import { ActionCard } from '@/components/layouts/Tabs/ActionCard'
import { CHAT_TEMPLATES } from '@/components/ui/AIAssistantPanel/AIAssistant.prompts'
import { AssistantAgentHarnessFooter } from '@/components/ui/AIAssistantPanel/AssistantAgentHarnessFooter'
import { AssistantChatForm } from '@/components/ui/AIAssistantPanel/AssistantChatForm'

export const ExplorerHomeTab = () => {
  const { home, hasCompletedOnboarding, isReady } = useExplorerPreferences()

  if (!isReady) return <ExplorerHomeLoading />
  if (!hasCompletedOnboarding) return <ExplorerOnboarding />
  if (home === 'query') return <ExplorerHomeQuery />

  return <ExplorerHomeContent />
}

export const ExplorerHomeLoading = () => (
  <div
    role="status"
    aria-label="Opening Explorer"
    className="flex h-full items-center justify-center bg-surface-100"
  >
    <Loader2Icon
      size={18}
      className="animate-spin motion-reduce:animate-none text-foreground-muted"
    />
  </div>
)

const ExplorerHomeQuery = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const { createQuery, projectRef } = useCreateQuery()
  const openedProjectRef = useRef<string | undefined>(undefined)

  const openQuery = useEffectEvent(() => {
    if (ref !== projectRef || openedProjectRef.current === ref) return
    openedProjectRef.current = ref
    createQuery({ replace: true })
  })

  useEffect(() => openQuery(), [ref, projectRef])

  return <ExplorerHomeLoading />
}

const ExplorerHomeContent = () => {
  const { createNotebook } = useCreateNotebook()
  const { createQuery } = useCreateQuery()
  const { createChat } = useCreateChat()

  const [value, setValue] = useState<string>('')
  const isSqlQuery = isSqlStatement(value)

  return (
    <div className="flex flex-col h-full">
      <div
        className={cn(
          'flex-grow min-h-0 overflow-y-auto bg-surface-100 h-full',
          'flex flex-col items-center px-10'
        )}
      >
        <div className="w-full max-w-2xl my-auto py-10">
          <div className="text-center mb-6">
            <h1 className="heading-section">Run SQL. Chat with your project. Create a Notebook</h1>
          </div>

          <AssistantChatForm
            loading={false}
            className="bg"
            placeholder="Explore your data, check project health, create a notebook..."
            value={value}
            onValueChange={(e) => setValue(e.target.value)}
            onSubmit={(message) => createChat({ initialMessage: message })}
            secondaryAction={
              isSqlQuery
                ? {
                    label: 'Run SQL',
                    onClick: () => createQuery({ sql: value, autoRun: true }),
                  }
                : undefined
            }
          />
          <AssistantAgentHarnessFooter />

          <section className="mt-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ActionCard
                icon={<SquareCodeIcon className="h-4 w-4 text-foreground" strokeWidth={1.5} />}
                title="Run SQL"
                description="Write and run an ad-hoc query"
                bgColor="bg-blue-500"
                onClick={() => createQuery()}
              />
              <ActionCard
                icon={<NotebookTextIcon className="h-4 w-4 text-foreground" strokeWidth={1.5} />}
                title="Create a notebook"
                description="Combine notes, queries, and results"
                bgColor="bg-blue-500"
                onClick={() => createNotebook()}
              />
            </div>
          </section>

          <section className="mt-8 flex flex-col gap-y-3">
            <h2 className="text-sm font-medium text-foreground">Start with a template</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {NOTEBOOK_TEMPLATES.map((template) => (
                <ActionCard
                  key={template.title}
                  icon={<NotebookTextIcon className="h-4 w-4 text-foreground" strokeWidth={1.5} />}
                  title={template.title}
                  description={template.description}
                  bgColor="bg-blue-500"
                  onClick={() =>
                    createNotebook({ name: template.title, cells: template.buildCells() })
                  }
                />
              ))}
              {CHAT_TEMPLATES.map((template) => (
                <ActionCard
                  key={template.title}
                  icon={<template.icon className="h-4 w-4 text-foreground" strokeWidth={1.5} />}
                  title={template.title}
                  bgColor="bg-blue-500"
                  onClick={() =>
                    createChat({ name: template.title, initialMessage: template.initialMessage })
                  }
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
