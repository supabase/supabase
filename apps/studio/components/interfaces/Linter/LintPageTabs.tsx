import { InformationCircleIcon } from '@heroicons/react/16/solid'
import { MessageSquareMoreIcon } from 'lucide-react'
import { cn, Tabs, TabsList, TabsTrigger, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { LINT_TABS, LINTER_LEVELS } from '@/components/interfaces/Linter/Linter.constants'
import { parseLinterLevel } from '@/components/interfaces/Linter/Linter.utils'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { Lint } from '@/data/lint/lint-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useSetQueryStates } = createQueryHooks()

interface LintPageTabsProps {
  currentTab: LINTER_LEVELS
  isLoading: boolean
  activeLints: Lint[]
}
const LintCountLabel = ({
  tab,
  activeLints,
  isLoading,
}: {
  tab: (typeof LINT_TABS)[number]
  activeLints: Lint[]
  isLoading: boolean
}) => {
  let count = 0
  let label = ''
  if (tab.id === LINTER_LEVELS.ERROR) {
    count = activeLints.filter((lint) => lint.level === 'ERROR').length
    label = 'errors'
  }

  if (tab.id === LINTER_LEVELS.WARN) {
    count = activeLints.filter((lint) => lint.level === 'WARN').length
    label = 'warnings'
  }

  if (tab.id === LINTER_LEVELS.INFO) {
    count = activeLints.filter((lint) => lint.level === 'INFO').length
    label = 'suggestions'
  }

  return (
    <span className="text-xs text-foreground-muted group-hover:text-foreground-lighter group-data-[state=active]:text-foreground-lighter transition">
      {isLoading ? (
        <ShimmeringLoader className="w-20 pt-1" />
      ) : (
        <>
          {count} {label}
        </>
      )}
    </span>
  )
}

const LintPageTabs = ({ currentTab, isLoading, activeLints }: LintPageTabsProps) => {
  const setAdvisorQuery = useSetQueryStates(['preset', 'sort', 'search', 'id'], { history: 'push' })

  const switchTab = (level: LINTER_LEVELS) => {
    void setAdvisorQuery({ preset: level, sort: null, search: null, id: null })
  }

  useShortcut(SHORTCUT_IDS.ADVISORS_TAB_ERRORS, () => switchTab(LINTER_LEVELS.ERROR))
  useShortcut(SHORTCUT_IDS.ADVISORS_TAB_WARNINGS, () => switchTab(LINTER_LEVELS.WARN))
  useShortcut(SHORTCUT_IDS.ADVISORS_TAB_INFO, () => switchTab(LINTER_LEVELS.INFO))

  return (
    <Tabs
      value={currentTab}
      onValueChange={(value) => {
        const level = parseLinterLevel(value)
        if (level) switchTab(level)
      }}
    >
      <TabsList className={cn('flex gap-0 border-0 items-end z-10 relative')}>
        {LINT_TABS.map((tab) => (
          <ShortcutTooltip
            key={tab.id}
            shortcutId={tab.shortcutId}
            label={`Switch to ${tab.label}`}
            side="top"
            align="start"
          >
            <TabsTrigger
              value={tab.id}
              className={cn(
                'group relative',
                'px-6 py-3 border-b-0 flex flex-col items-start shadow-none! border-default border-t',
                'even:border-x last:border-r even:border-x-strong! last:border-r-strong!',
                tab.id === currentTab ? 'bg-surface-200!' : 'bg-surface-200/33!',
                'hover:bg-surface-100!',
                'data-[state=active]:bg-surface-200!',
                'hover:text-foreground-light',
                'transition'
              )}
            >
              {tab.id === currentTab && (
                <div className="absolute top-0 left-0 w-full h-px bg-foreground" />
              )}
              <div className="flex items-center gap-x-2">
                <span
                  className={
                    tab.id === LINTER_LEVELS.ERROR
                      ? 'text-destructive-600'
                      : tab.id === LINTER_LEVELS.WARN
                        ? 'text-warning'
                        : 'text-brand-500'
                  }
                >
                  <MessageSquareMoreIcon size={14} fill="currentColor" strokeWidth={0} />
                </span>

                <span className="">{tab.label}</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InformationCircleIcon className="transition text-foreground-muted w-3 h-3 data-[state=delayed-open]:text-foreground-light" />
                  </TooltipTrigger>
                  <TooltipContent side="top">{tab.description}</TooltipContent>
                </Tooltip>
              </div>
              <LintCountLabel tab={tab} activeLints={activeLints} isLoading={isLoading} />
            </TabsTrigger>
          </ShortcutTooltip>
        ))}
      </TabsList>
    </Tabs>
  )
}

export { LintPageTabs }
