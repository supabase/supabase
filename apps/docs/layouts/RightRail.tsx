'use client'

import { useBreakpoint } from 'common/hooks/useBreakpoint'
import { createContext, useContext, type PropsWithChildren, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { ScrollBar, ScrollRoot, ScrollViewport } from 'ui'

interface SlotProviderProps extends PropsWithChildren {
  value: HTMLElement | null
}

const RightRailContext = createContext<HTMLElement | null>(null)

export const RightRailProvider = ({ value, children }: SlotProviderProps) => (
  <RightRailContext value={value}>{children}</RightRailContext>
)

interface RightRailFrameProps extends PropsWithChildren {
  contentRef?: Ref<HTMLDivElement>
}

// the rail's column, shared by the layout's slot and the pages that render their own rail.
// `data-docs-right-rail` tells the top bar to draw its divider above the rail
export const RightRailFrame = ({ contentRef, children }: RightRailFrameProps) => (
  <aside
    data-docs-right-rail
    className="hidden lg:block w-(--docs-side-column-width) shrink-0 border-l"
  >
    <div
      ref={contentRef}
      className="sticky top-(--header-height) flex h-[calc(100vh-var(--header-height))] flex-col"
    >
      {children}
    </div>
  </aside>
)

export const RightRailPortal = ({ children }: PropsWithChildren) => {
  const target = useContext(RightRailContext)
  return target ? createPortal(children, target) : null
}

// the rail shows from lg, so below it the content stays in place for the mobile drawer
export const RightRailOnDesktop = ({ children }: PropsWithChildren) => {
  const target = useContext(RightRailContext)
  const isBelowDesktop = useBreakpoint('lg')
  return target && !isBelowDesktop
    ? createPortal(
        <ScrollRoot className="flex min-h-0 flex-1 flex-col">
          <ScrollViewport className="p-6">{children}</ScrollViewport>
          <ScrollBar />
        </ScrollRoot>,
        target
      )
    : children
}
