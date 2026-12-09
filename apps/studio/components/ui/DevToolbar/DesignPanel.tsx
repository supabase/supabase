import {
  ChevronDownIcon,
  CopyIcon,
  GripVerticalIcon,
  MinusIcon,
  RotateCcwIcon,
  XIcon,
} from 'lucide-react'
import { useRef, useSyncExternalStore, type PointerEvent } from 'react'
import { Button } from 'ui'
import { useSnapshot } from 'valtio'

import {
  DESIGN_PANEL_HEADER_HEIGHT,
  designPanelState,
  moveDesignPanel,
  resizeDesignPanel,
  setDesignPanelOpen,
  toggleDesignPanelCollapsed,
} from './DesignPanel.state'
import { useDocumentTheme } from './DesignTab.hooks'
import {
  copyDesignOverridesAsCss,
  designOverridesState,
  resetAllDesignOverrides,
} from './DesignTab.state'
import type { DesignTheme } from './DesignTab.types'
import { countAllOverrides } from './DesignTab.utils'
import { DesignTokenEditor } from './DesignTokenEditor'
import { IsolatedFrame } from './IsolatedFrame'

const VIEWPORT_MARGIN = 8

function subscribeToResize(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}
const getViewportWidth = () => window.innerWidth
const getViewportHeight = () => window.innerHeight

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

type DragState = {
  kind: 'move' | 'resize'
  startScreenX: number
  startScreenY: number
  startA: number
  startB: number
}

/**
 * Pointer drag that works across the iframe boundary: screen coordinates stay stable
 * while the frame itself moves under the pointer.
 */
function useFrameDrag(onDrag: (drag: DragState, dx: number, dy: number) => void) {
  const dragRef = useRef<DragState | null>(null)

  const start = (
    event: PointerEvent<HTMLElement>,
    drag: Omit<DragState, 'startScreenX' | 'startScreenY'>
  ) => {
    dragRef.current = { ...drag, startScreenX: event.screenX, startScreenY: event.screenY }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.preventDefault()
  }

  const handlers = {
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const drag = dragRef.current
      if (!drag) return
      onDrag(drag, event.screenX - drag.startScreenX, event.screenY - drag.startScreenY)
    },
    onPointerUp: () => {
      dragRef.current = null
    },
    onPointerCancel: () => {
      dragRef.current = null
    },
  }

  return { start, handlers }
}

export const DesignPanel = () => {
  const { x, y, width, height, isCollapsed } = useSnapshot(designPanelState)
  const theme = useDocumentTheme()
  const viewportWidth = useSyncExternalStore(subscribeToResize, getViewportWidth, () => 1280)
  const viewportHeight = useSyncExternalStore(subscribeToResize, getViewportHeight, () => 800)

  // Clamp on read rather than on write, so a panel placed on a large screen comes back
  // where it was once the window grows again.
  const frameWidth = Math.min(width, viewportWidth - VIEWPORT_MARGIN * 2)
  const frameHeight = isCollapsed
    ? DESIGN_PANEL_HEADER_HEIGHT
    : Math.min(height, viewportHeight - VIEWPORT_MARGIN * 2)
  const left = clamp(x, VIEWPORT_MARGIN, viewportWidth - frameWidth - VIEWPORT_MARGIN)
  const top = clamp(
    y,
    VIEWPORT_MARGIN,
    viewportHeight - DESIGN_PANEL_HEADER_HEIGHT - VIEWPORT_MARGIN
  )

  const drag = useFrameDrag((state, dx, dy) => {
    if (state.kind === 'move') moveDesignPanel(state.startA + dx, state.startB + dy)
    else resizeDesignPanel(state.startA + dx, state.startB + dy)
  })

  const handleHeaderPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    drag.start(event, { kind: 'move', startA: left, startB: top })
  }

  const handleResizePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    drag.start(event, { kind: 'resize', startA: frameWidth, startB: frameHeight })
  }

  return (
    <div
      // Inline styles: the wrapper lives in the app document, so Tailwind tokens here
      // would follow the overrides being edited.
      style={{
        position: 'fixed',
        left,
        top,
        width: frameWidth,
        height: frameHeight + 2,
        zIndex: 100,
        // Radix modals set pointer-events: none on <body>.
        pointerEvents: 'auto',
        borderRadius: 8,
        overflow: 'hidden',
        border: `1px solid ${theme === 'dark' ? 'rgb(255 255 255 / 0.14)' : 'rgb(0 0 0 / 0.14)'}`,
        boxShadow: '0 16px 48px rgb(0 0 0 / 0.35)',
      }}
    >
      <IsolatedFrame title="Design panel" style={{ width: '100%', height: '100%' }}>
        <div className="relative flex h-screen flex-col bg-dash-sidebar text-foreground">
          <PanelHeader
            theme={theme}
            isCollapsed={isCollapsed}
            onPointerDown={handleHeaderPointerDown}
            {...drag.handlers}
          />
          {!isCollapsed && (
            <>
              <DesignTokenEditor theme={theme} />
              <div
                role="separator"
                aria-label="Resize design panel"
                title="Drag to resize"
                className="absolute bottom-0 right-0 flex size-4 cursor-se-resize items-end justify-end p-0.5"
                onPointerDown={handleResizePointerDown}
                {...drag.handlers}
              >
                <span className="size-2 border-b-2 border-r-2 border-foreground-muted" />
              </div>
            </>
          )}
        </div>
      </IsolatedFrame>
    </div>
  )
}

const PanelHeader = ({
  theme,
  isCollapsed,
  ...dragHandlers
}: {
  theme: DesignTheme
  isCollapsed: boolean
  onPointerDown: (event: PointerEvent<HTMLElement>) => void
  onPointerMove: (event: PointerEvent<HTMLElement>) => void
  onPointerUp: () => void
  onPointerCancel: () => void
}) => {
  const { overrides } = useSnapshot(designOverridesState)
  const overrideCount = countAllOverrides(overrides)

  return (
    <div
      className="flex shrink-0 items-center border-b pr-1"
      style={{ height: DESIGN_PANEL_HEADER_HEIGHT }}
    >
      <div
        className="flex h-full min-w-0 flex-1 cursor-grab touch-none select-none items-center gap-2 pl-2 active:cursor-grabbing"
        title="Drag to move, double-click to collapse"
        onDoubleClick={toggleDesignPanelCollapsed}
        {...dragHandlers}
      >
        <GripVerticalIcon size={14} className="shrink-0 text-foreground-muted" />
        <span className="font-mono text-xs uppercase tracking-wide text-foreground">Design</span>
        <span
          className="rounded-sm bg-surface-300 px-1.5 font-mono text-xs text-foreground-light"
          title={`Color tokens edit the ${theme} theme`}
        >
          {theme}
        </span>
        {overrideCount > 0 && (
          <span className="font-mono text-xs text-warning" title="Overridden tokens">
            {overrideCount}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center">
        <Button
          variant="text"
          size="tiny"
          icon={<CopyIcon />}
          aria-label="Copy overrides as CSS"
          title="Copy overrides as CSS"
          disabled={overrideCount === 0}
          className="h-7 px-1.5"
          onClick={copyDesignOverridesAsCss}
        />
        <Button
          variant="text"
          size="tiny"
          icon={<RotateCcwIcon />}
          aria-label="Reset all overrides"
          title="Reset all overrides"
          disabled={overrideCount === 0}
          className="h-7 px-1.5"
          onClick={resetAllDesignOverrides}
        />
        <Button
          variant="text"
          size="tiny"
          icon={isCollapsed ? <ChevronDownIcon /> : <MinusIcon />}
          aria-label={isCollapsed ? 'Expand design panel' : 'Collapse design panel'}
          title={isCollapsed ? 'Expand' : 'Collapse'}
          className="h-7 px-1.5"
          onClick={toggleDesignPanelCollapsed}
        />
        <Button
          variant="text"
          size="tiny"
          icon={<XIcon />}
          aria-label="Close design panel"
          title="Close (overrides stay applied)"
          className="h-7 px-1.5"
          onClick={() => setDesignPanelOpen(false)}
        />
      </div>
    </div>
  )
}
