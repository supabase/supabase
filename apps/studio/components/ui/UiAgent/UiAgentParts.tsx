import { createParts } from '@ui-sdk/react/primitive'
import type { ReactNode } from 'react'

import { useIsUiAgentDemoEnabled } from '@/lib/ui-agent/ui-agent-demo'
import {
  agentChoice,
  agentCells,
  agentFilters,
  agentPressable,
  agentText,
  agentToggle,
  type AgentCellEdit,
  type AgentChoiceItem,
  type AgentFilter,
} from '@/lib/ui-agent/ui-agent-primitives'

const { Root: AgentChoiceRoot } = createParts(agentChoice, { root: 'div' })
const { Root: AgentPressableRoot } = createParts(agentPressable, { root: 'div' })
const { Root: AgentTextRoot } = createParts(agentText, { root: 'div' })
const { Root: AgentToggleRoot } = createParts(agentToggle, { root: 'div' })
const { Root: AgentFiltersRoot } = createParts(agentFilters, { root: 'div' })
const { Root: AgentCellsRoot } = createParts(agentCells, { root: 'div' })

/** Lets an agent read and add row filters; renders its children untouched otherwise. */
export const AgentFiltersField = ({
  label,
  filters,
  onAdd,
  onClear,
  className,
  children,
}: {
  label: string
  filters: AgentFilter[]
  onAdd: (filter: AgentFilter) => void
  onClear: () => void
  className?: string
  children: ReactNode
}) => {
  const isEnabled = useIsUiAgentDemoEnabled()
  if (!isEnabled) return <div className={className}>{children}</div>
  return (
    <AgentFiltersRoot
      aria-label={label}
      value={filters}
      onAdd={onAdd}
      onClear={onClear}
      className={className}
    >
      {children}
    </AgentFiltersRoot>
  )
}

/** Lets an agent edit grid cells in place; renders its children untouched otherwise. */
export const AgentCellsField = ({
  label,
  onEdit,
  className,
  children,
}: {
  label: string
  onEdit: (edit: AgentCellEdit) => string | undefined
  className?: string
  children: ReactNode
}) => {
  const isEnabled = useIsUiAgentDemoEnabled()
  if (!isEnabled) return <>{children}</>
  return (
    <AgentCellsRoot aria-label={label} onEdit={onEdit} className={className}>
      {children}
    </AgentCellsRoot>
  )
}

export {
  AgentChoiceRoot as AgentChoice,
  AgentPressableRoot as AgentPressable,
  AgentTextRoot as AgentText,
}

/*
 * The wrappers below render their children untouched unless the UI agent demo is on, so a form
 * field opts in with one line and looks the same either way.
 */

export const AgentTextField = ({
  label,
  value,
  onValueChange,
  children,
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
}) => {
  const isEnabled = useIsUiAgentDemoEnabled()
  if (!isEnabled) return children
  return (
    <AgentTextRoot aria-label={label} value={value} onValueChange={onValueChange}>
      {children}
    </AgentTextRoot>
  )
}

export const AgentChoiceField = ({
  label,
  items,
  value,
  onValueChange,
  children,
}: {
  label: string
  items: AgentChoiceItem[]
  value: string | null
  onValueChange: (value: string) => void
  children: ReactNode
}) => {
  const isEnabled = useIsUiAgentDemoEnabled()
  if (!isEnabled) return children
  return (
    <AgentChoiceRoot aria-label={label} items={items} value={value} onValueChange={onValueChange}>
      {children}
    </AgentChoiceRoot>
  )
}

export const AgentToggleField = ({
  label,
  checked,
  onCheckedChange,
  children,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  children: ReactNode
}) => {
  const isEnabled = useIsUiAgentDemoEnabled()
  if (!isEnabled) return children
  return (
    <AgentToggleRoot aria-label={label} checked={checked} onCheckedChange={onCheckedChange}>
      {children}
    </AgentToggleRoot>
  )
}

/** A button the agent can use. With `confirm`, the agent has to wait for the person to allow it. */
export const AgentButtonField = ({
  label,
  confirm,
  className,
  children,
}: {
  label: string
  confirm?: string
  className?: string
  children: ReactNode
}) => {
  const isEnabled = useIsUiAgentDemoEnabled()
  if (!isEnabled) return children
  return (
    <AgentPressableRoot aria-label={label} data-agent-confirm={confirm} className={className}>
      {children}
    </AgentPressableRoot>
  )
}
