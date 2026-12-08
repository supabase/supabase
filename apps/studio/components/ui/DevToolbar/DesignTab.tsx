import { CopyIcon, SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, cn, copyToClipboard, InputGroup, InputGroupAddon, InputGroupInput } from 'ui'
import { useSnapshot } from 'valtio'

import { DESIGN_TOKEN_GROUPS, DESIGN_TOKENS } from './DesignTab.constants'
import { readComputedTokenValues, useDocumentTheme } from './DesignTab.hooks'
import {
  designOverridesState,
  resetAllDesignOverrides,
  resetDesignOverride,
  resetDesignOverrides,
  setDesignOverride,
} from './DesignTab.state'
import type { DesignTokenGroupId } from './DesignTab.types'
import { buildOverridesCss, countOverrides, getOverrideBucket } from './DesignTab.utils'
import { DesignTokenRow } from './DesignTokenRow'

export const DesignTab = () => {
  const theme = useDocumentTheme()
  const { overrides } = useSnapshot(designOverridesState)
  // Re-read every render: theme and override changes both re-render this component.
  const computedValues = readComputedTokenValues(DESIGN_TOKENS)
  const [activeGroupId, setActiveGroupId] = useState<DesignTokenGroupId>('color-system')
  const [filter, setFilter] = useState('')

  const normalizedFilter = filter.trim().toLowerCase()
  const activeGroup = DESIGN_TOKEN_GROUPS.find((group) => group.id === activeGroupId)
  const visibleTokens = normalizedFilter
    ? DESIGN_TOKENS.filter(
        (token) =>
          token.label.toLowerCase().includes(normalizedFilter) ||
          token.id.toLowerCase().includes(normalizedFilter)
      )
    : DESIGN_TOKENS.filter((token) => token.group === activeGroupId)

  const totalOverrideCount =
    Object.keys(overrides.global).length +
    Object.keys(overrides.dark).length +
    Object.keys(overrides.light).length
  const visibleOverrideCount = countOverrides(overrides, visibleTokens, theme)
  const hasThemeScopedTokens = visibleTokens.some((token) => token.scope === 'theme')

  const handleCopyCss = () => {
    copyToClipboard(
      buildOverridesCss(designOverridesState.overrides, DESIGN_TOKENS, 'export'),
      () => toast.success('Copied design overrides as CSS')
    )
  }

  return (
    <div className="flex h-full min-h-0">
      <div className="flex w-52 shrink-0 flex-col border-r">
        <nav className="flex flex-col gap-0.5 p-3" aria-label="Design token groups">
          {DESIGN_TOKEN_GROUPS.map((group) => {
            const groupTokens = DESIGN_TOKENS.filter((token) => token.group === group.id)
            const count = countOverrides(overrides, groupTokens, theme)
            const isActive = !normalizedFilter && group.id === activeGroupId
            return (
              <button
                key={group.id}
                type="button"
                tabIndex={0}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setActiveGroupId(group.id)
                  setFilter('')
                }}
                className={cn(
                  'flex items-center justify-between rounded-sm px-3 py-1.5 text-left font-mono text-xs uppercase tracking-wide',
                  isActive
                    ? 'bg-surface-300 text-foreground'
                    : 'text-foreground-light hover:bg-surface-200'
                )}
              >
                <span>{group.label}</span>
                {count > 0 && <span className="text-foreground-lighter">{count}</span>}
              </button>
            )
          })}
        </nav>
        {totalOverrideCount > 0 && (
          <div className="mt-auto border-t p-2">
            <Button variant="outline" size="tiny" block onClick={resetAllDesignOverrides}>
              Reset all ({totalOverrideCount})
            </Button>
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b px-4 py-2">
          <InputGroup className="w-full max-w-xs">
            <InputGroupInput
              size="tiny"
              placeholder="Filter tokens"
              aria-label="Filter design tokens"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && filter) {
                  event.stopPropagation()
                  setFilter('')
                }
              }}
            />
            <InputGroupAddon>
              <SearchIcon size={14} className="text-foreground-lighter" />
            </InputGroupAddon>
          </InputGroup>
          <div className="flex items-center gap-2">
            {hasThemeScopedTokens && (
              <span className="text-xs text-foreground-lighter">
                Color tokens edit the <span className="text-foreground-light">{theme}</span> theme
              </span>
            )}
            <Button
              variant="default"
              size="tiny"
              disabled={visibleOverrideCount === 0}
              onClick={() => resetDesignOverrides(visibleTokens, theme)}
            >
              {normalizedFilter ? 'Reset matches' : 'Reset group'}
            </Button>
            <Button
              variant="default"
              size="tiny"
              icon={<CopyIcon />}
              disabled={totalOverrideCount === 0}
              onClick={handleCopyCss}
            >
              Copy CSS
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pb-6">
          {!normalizedFilter && activeGroup && (
            <p className="border-b px-4 py-2 text-xs text-foreground-light">
              {activeGroup.description}
            </p>
          )}
          {visibleTokens.length === 0 ? (
            <p className="py-8 text-center text-sm text-foreground-lighter">
              No tokens match &quot;{filter}&quot;.
            </p>
          ) : (
            <div className="divide-y">
              {visibleTokens.map((token) => (
                <DesignTokenRow
                  key={token.id}
                  token={token}
                  baseValue={computedValues[token.id]}
                  overrideValue={overrides[getOverrideBucket(token, theme)][token.id]}
                  onChange={(value) => setDesignOverride(token, theme, value)}
                  onReset={() => resetDesignOverride(token, theme)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
