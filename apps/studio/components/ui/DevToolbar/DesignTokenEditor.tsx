import { ChevronRightIcon, SearchIcon } from 'lucide-react'
import { useState } from 'react'
import {
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from 'ui'
import { useSnapshot } from 'valtio'

import { designPanelState, setDesignGroupOpen } from './DesignPanel.state'
import { DESIGN_TOKEN_GROUPS, DESIGN_TOKENS } from './DesignTab.constants'
import { readComputedTokenValues } from './DesignTab.hooks'
import { designOverridesState, resetDesignOverride, setDesignOverride } from './DesignTab.state'
import type { DesignTheme, DesignToken } from './DesignTab.types'
import { countOverrides, getOverrideBucket } from './DesignTab.utils'
import { DesignTokenRow } from './DesignTokenRow'

export const DesignTokenEditor = ({ theme }: { theme: DesignTheme }) => {
  const { overrides } = useSnapshot(designOverridesState)
  const { openGroups } = useSnapshot(designPanelState)
  const [filter, setFilter] = useState('')
  // Re-read every render: theme and override changes both re-render this component.
  const computedValues = readComputedTokenValues(DESIGN_TOKENS)

  const normalizedFilter = filter.trim().toLowerCase()
  const matchingTokens = DESIGN_TOKENS.filter(
    (token) =>
      token.label.toLowerCase().includes(normalizedFilter) ||
      token.id.toLowerCase().includes(normalizedFilter)
  )

  const renderRow = (token: DesignToken) => (
    <DesignTokenRow
      key={token.id}
      token={token}
      baseValue={computedValues[token.id]}
      overrideValue={overrides[getOverrideBucket(token, theme)][token.id]}
      onChange={(value) => setDesignOverride(token, theme, value)}
      onReset={() => resetDesignOverride(token, theme)}
    />
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b p-2">
        <InputGroup>
          <InputGroupInput
            size="tiny"
            placeholder="Filter tokens"
            aria-label="Filter design tokens"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && filter) setFilter('')
            }}
          />
          <InputGroupAddon>
            <SearchIcon size={14} className="text-foreground-lighter" />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {normalizedFilter && matchingTokens.length === 0 && (
          <p className="px-3 py-8 text-center text-xs text-foreground-lighter">
            No tokens match &quot;{filter}&quot;.
          </p>
        )}
        {normalizedFilter && matchingTokens.length > 0 && (
          <div className="divide-y">{matchingTokens.map(renderRow)}</div>
        )}
        {!normalizedFilter &&
          DESIGN_TOKEN_GROUPS.map((group) => {
            const groupTokens = DESIGN_TOKENS.filter((token) => token.group === group.id)
            const count = countOverrides(overrides, groupTokens, theme)
            const isOpen = openGroups.includes(group.id)
            return (
              <Collapsible
                key={group.id}
                open={isOpen}
                onOpenChange={(open) => setDesignGroupOpen(group.id, open)}
                className="border-b"
              >
                <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-surface-200">
                  <ChevronRightIcon
                    size={14}
                    className={cn(
                      'shrink-0 text-foreground-lighter transition-transform',
                      isOpen && 'rotate-90'
                    )}
                  />
                  <span className="flex-1 font-mono text-xs uppercase tracking-wide text-foreground-light">
                    {group.label}
                  </span>
                  {count > 0 && <span className="font-mono text-xs text-warning">{count}</span>}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <p className="px-3 pb-2 text-xs text-foreground-lighter">{group.description}</p>
                  <div className="divide-y border-t">{groupTokens.map(renderRow)}</div>
                </CollapsibleContent>
              </Collapsible>
            )
          })}
      </div>
    </div>
  )
}
