import { useNavigate } from '@tanstack/react-router'
import { useMemo, type ComponentProps } from 'react'

import { buildTableEditorUrl } from '@/components/grid/SupabaseGrid.utils'
import { AgentChoice } from '@/components/ui/UiAgent/UiAgentParts'
import type { Entity } from '@/data/entity-types/entity-types-infinite-query'
import { navigateToUrl } from '@/lib/navigation'

/**
 * Lets the Assistant open a table from the Table Editor's list by name. The list is virtualized,
 * so the choices come from the loaded entities rather than the rows on screen.
 */
export const TableListAgentChoice = ({
  entities,
  activeId,
  projectRef,
  children,
  ...props
}: {
  entities: Entity[]
  activeId: number | undefined
  projectRef: string | undefined
} & ComponentProps<'div'>) => {
  const navigate = useNavigate()
  const items = useMemo(
    () => entities.map((entity) => ({ value: entity.name, label: entity.name })),
    [entities]
  )
  const value = entities.find((entity) => entity.id === activeId)?.name ?? null

  const handleValueChange = (name: string) => {
    const entity = entities.find((candidate) => candidate.name === name)
    if (!entity || !projectRef) return
    navigateToUrl(
      navigate,
      buildTableEditorUrl({ projectRef, tableId: entity.id, schema: entity.schema })
    )
  }

  return (
    <AgentChoice
      aria-label="Tables"
      items={items}
      value={value}
      onValueChange={handleValueChange}
      {...props}
    >
      {children}
    </AgentChoice>
  )
}
