import { ChevronRightIcon } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react'
import { cn, Collapsible, CollapsibleContent, CollapsibleTrigger } from 'ui'

type WorkSummaryProps = PropsWithChildren<{
  label: ReactNode
  /** Shimmers the label to show work is in progress. */
  isActive?: boolean
}>

const FADE = '1.5rem'

/** Fades whichever edges have more to scroll to, so a fade never hides the first or last step. */
function getScrollMask({ canScrollUp, canScrollDown }: ScrollEdges) {
  if (!canScrollUp && !canScrollDown) return undefined
  const top = canScrollUp ? `transparent, black ${FADE}` : 'black, black'
  const bottom = canScrollDown ? `black calc(100% - ${FADE}), transparent` : 'black'
  return `linear-gradient(to bottom, ${top}, ${bottom})`
}

type ScrollEdges = { canScrollUp: boolean; canScrollDown: boolean }

const readScrollEdges = (element: HTMLElement): ScrollEdges => ({
  canScrollUp: element.scrollTop > 1,
  canScrollDown: element.scrollTop + element.clientHeight < element.scrollHeight - 1,
})

/**
 * Folds an assistant turn's steps behind one "Worked for…" row. Opened, the steps scroll in a
 * short area pinned to the latest one, with fades on the edges that have more to scroll to.
 */
export function WorkSummary({ label, isActive = false, children }: WorkSummaryProps) {
  const [isOpen, setIsOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState<ScrollEdges>({ canScrollUp: false, canScrollDown: false })

  const updateEdges = useCallback(() => {
    const scrollArea = scrollRef.current
    if (!scrollArea) return
    const next = readScrollEdges(scrollArea)
    setEdges((current) =>
      current.canScrollUp === next.canScrollUp && current.canScrollDown === next.canScrollDown
        ? current
        : next
    )
  }, [])

  useEffect(() => {
    const scrollArea = scrollRef.current
    if (!isOpen || !scrollArea) return
    scrollArea.scrollTop = scrollArea.scrollHeight
    updateEdges()
    // Steps that expand or stream in change what's left to scroll to.
    const observer = new ResizeObserver(updateEdges)
    observer.observe(scrollArea)
    for (const child of scrollArea.children) observer.observe(child)
    return () => observer.disconnect()
  }, [isOpen, children, updateEdges])

  const mask = getScrollMask(edges)

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-full max-w-3xl mx-auto mb-5 text-foreground-lighter"
    >
      <CollapsibleTrigger
        className={cn(
          'group/work flex items-center gap-2 w-full pb-3 border-b text-left transition-colors',
          'hover:text-foreground-light outline-none focus-visible:ring-1 focus-visible:ring-foreground-muted rounded-xs'
        )}
      >
        <ChevronRightIcon
          strokeWidth={1.5}
          size={14}
          className="shrink-0 transition-transform duration-200 ease-out group-data-[state=open]/work:rotate-90"
        />
        <span className={cn('min-w-0 truncate', isActive && 'shimmer')}>{label}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-open:animate-collapsible-down data-closed:animate-collapsible-up">
        <div
          ref={scrollRef}
          onScroll={updateEdges}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
          className="max-h-72 overflow-y-auto pt-5 pb-1"
        >
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
