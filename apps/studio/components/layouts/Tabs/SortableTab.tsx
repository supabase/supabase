import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { XIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, type KeyboardEvent } from 'react'
import { cn, TabsTrigger } from 'ui'

import { useEditorType } from '../editors/EditorsLayout.hooks'
import { EntityTypeIcon } from '@/components/ui/EntityTypeIcon'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useTabsStateSnapshot, type Tab } from '@/state/tabs'

/**
 * Individual draggable tab component that handles:
 * - Drag
 * - Drop functionality
 * - Dynamic schema name display
 * - Tab label animations
 * - Close button interactions
 *
 * Markup: sortable shell (plain div) → TabsTrigger + close as siblings.
 * dnd-kit `attributes` are intentionally not spread on the shell — they inject
 * `role="button"` / `tabIndex={0}`, which nested a second button around the tab.
 * Only PointerSensor is used for reorder, so those attributes are not required.
 *
 * Keyboard: ←/→ move between tabs (Radix). Delete/Backspace on a focused tab
 * closes it. The active tab's close button is in the tab order.
 */
export const SortableTab = ({
  tab,
  index,
  openTabs,
  onClose,
}: {
  tab: Tab
  index: number
  openTabs: Tab[]
  onClose: (id: string) => void
}) => {
  const editor = useEditorType()
  const tabs = useTabsStateSnapshot()
  // Reading the registration version subscribes this tab to handler (un)registers,
  // so an indicator registered after first paint (handlers register in an effect)
  // is still picked up. The layout stays agnostic of what the indicator shows.
  void tabs.handlerRegistrationVersion
  const StatusIndicator = tabs.getTabStatusIndicator(tab.type)
  const { selectedSchema: currentSchema } = useQuerySchemaState()
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id: tab.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
  }

  // Update schema visibility check to include URL param comparison
  const shouldShowSchema = useMemo(() => {
    // For both table and schema tabs, show schema if:
    // Any tab has a different schema than the current schema parameter
    return openTabs.some((t) => editor === 'table' && t.metadata?.schema !== currentSchema)
  }, [openTabs, currentSchema, editor])

  const isActive = tabs.activeTab === tab.id

  const closeTabFromKeyboard = (event: KeyboardEvent) => {
    if (tab.closable === false) return
    if (event.key !== 'Delete' && event.key !== 'Backspace') return
    event.preventDefault()
    event.stopPropagation()
    onClose(tab.id)
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layoutId={tab.id}
      transition={{ duration: 0.045 }}
      animate={{ opacity: isDragging ? 0 : 1 }}
      className={cn('flex items-center h-(--header-height)', index === 0 && 'border-l')}
    >
      <div className="group/tab relative flex h-full min-w-0 items-center">
        <TabsTrigger
          value={tab.id}
          onAuxClick={(e) => {
            // Middle click closes tab
            if (e.button === 1 && tab.closable !== false) {
              e.preventDefault()
              onClose(tab.id)
            }
          }}
          onDoubleClick={() => tabs.makeTabPermanent(tab.id)}
          onKeyDown={closeTabFromKeyboard}
          className={cn(
            'flex items-center gap-2 pl-3 pr-2.5 text-xs',
            'bg-dash-sidebar/50 dark:bg-surface-100/50',
            'data-[state=active]:bg-dash-sidebar dark:data-[state=active]:bg-surface-100',
            'border-b border-default',
            'data-[state=active]:border-b-background-dash-sidebar dark:data-[state=active]:border-b-background-surface-100',
            'relative group h-full',
            'hover:bg-surface-300 dark:hover:bg-surface-100',
            tab.isPreview && 'italic font-light' // Optional: style preview tabs differently
          )}
          {...listeners}
        >
          <EntityTypeIcon type={tab.type} sqlSource={tab.metadata?.sqlSource} />
          <div className="flex items-center gap-0">
            <AnimatePresence mode="popLayout" initial>
              {shouldShowSchema && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-foreground-muted group-data-[state=active]:text-foreground-lighter"
                >
                  {/* One text node, so a schema change can't insert before a node that browser
                      translation replaced */}
                  {`${tab?.metadata?.schema ?? ''}.`}
                </motion.span>
              )}
            </AnimatePresence>
            <span>{tab.label || 'Untitled'}</span>
          </div>
          {/* Reserve status/close slot width; close is a sibling overlay, not nested. */}
          <div
            className="relative ml-1 flex size-5 shrink-0 items-center justify-center"
            aria-hidden
          >
            {StatusIndicator && (
              <span className="absolute inset-0 flex items-center justify-center group-hover/tab:opacity-0 group-focus-visible/tab:opacity-0">
                <StatusIndicator tab={tab} />
              </span>
            )}
          </div>
          <div className="absolute w-full top-0 left-0 right-0 h-px bg-foreground opacity-0 group-data-[state=active]:opacity-100" />
        </TabsTrigger>
        {/* Sibling of TabsTrigger — not nested inside the tab button.
            Only the active tab's close is in the tab order (roving tabs). Delete/Backspace
            on the focused tab also closes. */}
        {tab.closable !== false && (
          <button
            type="button"
            tabIndex={isActive ? 0 : -1}
            aria-label="Close tab"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onClose(tab.id)
            }}
            onMouseDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onPointerDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            className={cn(
              'absolute top-1/2 right-2.5 z-10 -translate-y-1/2',
              'flex size-5 items-center justify-center rounded-xs',
              'opacity-0 group-hover/tab:opacity-100 group-focus-visible/tab:opacity-100 focus-visible:opacity-100',
              'hover:bg-200 focus-ring',
              'cursor-pointer'
            )}
          >
            <XIcon size={12} className="text-foreground-light" />
          </button>
        )}
      </div>
      {index < openTabs.length && (
        <div role="separator" className="h-full w-px bg-border" key={`separator-${tab.id}`} />
      )}
    </motion.div>
  )
}
