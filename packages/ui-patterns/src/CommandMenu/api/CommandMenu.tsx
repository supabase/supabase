'use client'

import { defaultFilter } from 'cmdk'
import { useBreakpoint } from 'common'
import useDragToClose from 'common/hooks/useDragToClose'
import { AlertTriangle, ArrowLeft, Search } from 'lucide-react'
import { VisuallyHidden } from 'radix-ui'
import type { HTMLAttributes, MouseEvent, PropsWithChildren, ReactElement, ReactNode } from 'react'
import { Children, cloneElement, forwardRef, isValidElement, useEffect, useMemo } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import {
  Button,
  cn,
  Command,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  KeyboardShortcut,
} from 'ui'

import { useCurrentPage, usePageComponent, usePopPage } from './hooks/pagesHooks'
import { useCommandMenuTelemetryContext } from './hooks/useCommandMenuTelemetryContext'
import {
  useCommandMenuOpen,
  useCommandMenuSize,
  useSetCommandMenuOpen,
  useSetupCommandMenuTouchEvents,
} from './hooks/viewHooks'

function Breadcrumb({ className }: { className?: string }) {
  const currPage = useCurrentPage()
  const popPage = usePopPage()

  if (!currPage) return

  return (
    <button
      type="button"
      className={cn(
        'p-2 bg-overlay flex items-center gap-2 text-xs text-foreground-muted',
        className
      )}
      onClick={popPage}
    >
      <ArrowLeft width={12} height={12} />
      {currPage.name}
    </button>
  )
}

// cmdk's default scorer fuzzy-matches scattered characters across long values, e.g. "colors"
// matches "Branch integration, Vercel integration, ..." with a score around 0.00002. Genuine
// prefix/substring/word matches score well above this threshold.
const MIN_FILTER_SCORE = 0.01

const KEYWORD_MATCH_SCORE = 0.5

// `value` is fuzzy-matched; `keywords` only match as a substring so that long keyword strings
// don't produce scattered-character matches (e.g. "blog" against "Branch integration, ...").
const filterWithMinScore: typeof defaultFilter = (value, search, keywords) => {
  const score = defaultFilter(value, search)
  const normalizedSearch = search.trim().toLowerCase()
  const hasKeywordMatch =
    normalizedSearch.length > 0 &&
    keywords?.some((keyword) => keyword.toLowerCase().includes(normalizedSearch))
  const valueScore = score < MIN_FILTER_SCORE ? 0 : score
  return hasKeywordMatch ? Math.max(valueScore, KEYWORD_MATCH_SCORE) : valueScore
}

const CommandWrapper = forwardRef<
  React.ElementRef<typeof Command>,
  React.ComponentPropsWithoutRef<typeof Command>
>(({ children, className, ...props }, ref) => {
  return (
    <Command
      ref={ref}
      filter={filterWithMinScore}
      className={cn(
        'h-full w-full flex flex-col overflow-hidden',
        '**:[[cmdk-group]]:px-2 **:[[cmdk-group]]:bg-transparent! **:[[cmdk-group-heading]]:bg-transparent! **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-border-stronger **:[[cmdk-input]]:h-12',
        '[&_[cmdk-item]_svg]:h-5',
        '[&_[cmdk-item]_svg]:w-5',
        '[&_[cmdk-item]_svg]:stroke-1',
        '[&_[cmdk-input-wrapper]_svg]:h-5',
        '[&_[cmdk-input-wrapper]_svg]:w-5',
        '[&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0',
        className
      )}
      {...props}
    >
      {children}
    </Command>
  )
})
CommandWrapper.displayName = Command.displayName

function CommandError({ resetErrorBoundary }: { resetErrorBoundary: () => void }) {
  return (
    <div className={cn('min-h-64', 'flex items-center justify-center')}>
      <div className="p-10 flex flex-col items-center gap-6 mt-4">
        <AlertTriangle strokeWidth={1.5} size={40} />
        <p className="text-lg text-center">
          Sorry, looks like we&apos;re having some issues with the command menu!
        </p>
        <p className="text-sm text-center">Please try again in a bit.</p>
        <Button size="tiny" variant="secondary" onClick={resetErrorBoundary}>
          Try again?
        </Button>
      </div>
    </div>
  )
}

function PageSwitch({ children }: PropsWithChildren) {
  const PageComponent = usePageComponent()

  return PageComponent ? <PageComponent /> : <CommandWrapper>{children}</CommandWrapper>
}

function useTouchGestures({ toggleOpen }: { toggleOpen: () => void }) {
  const { ref, handleTouchStart, handleTouchMove, handleTouchEnd } = useDragToClose({
    onClose: toggleOpen,
  })

  const setupTouchHandlers = useSetupCommandMenuTouchEvents()
  const touchHandlers = useMemo(
    () => ({ handleTouchStart, handleTouchMove, handleTouchEnd }),
    [handleTouchStart, handleTouchMove, handleTouchEnd]
  )
  useEffect(() => {
    setupTouchHandlers(touchHandlers)
  }, [touchHandlers])

  return { ref }
}

/**
 * Toggles the command menu from a click on a trigger, reporting `command_menu_opened`
 * when it opens. For custom triggers that can't go through `CommandMenuTrigger`.
 */
function useCommandMenuTriggerClick(onOpen?: (open: boolean) => void) {
  const open = useCommandMenuOpen()
  const setOpen = useSetCommandMenuOpen()
  const telemetryContext = useCommandMenuTelemetryContext()

  return () => {
    setOpen(!open)
    onOpen?.(!open)

    // Send telemetry when opening via click
    if (!open && telemetryContext?.onTelemetry) {
      const event = {
        action: 'command_menu_opened' as const,
        properties: {
          trigger_type: 'search_input' as const,
          app: telemetryContext.app,
        },
        groups: {},
      }

      telemetryContext.onTelemetry(event)
    }
  }
}

function CommandMenuTrigger({ children }: PropsWithChildren) {
  const open = useCommandMenuOpen()

  const childFromProps = Children.only(children) as ReactElement<
    {
      onClick?: (event: MouseEvent) => void
      onOpen?: (open: boolean) => void
    } & HTMLAttributes<HTMLElement>
  >
  const handleOpen = useCommandMenuTriggerClick(
    isValidElement(childFromProps) ? childFromProps.props.onOpen : undefined
  )
  if (!childFromProps || !isValidElement(childFromProps)) return null

  const childWithClickHandler = cloneElement(childFromProps, {
    onClick: handleOpen,
    'aria-haspopup': 'dialog',
    'aria-expanded': open,
    'aria-controls': 'command-menu-dialog-content',
    className: cn(
      'h-10 px-4 py-2',
      'inline-flex items-center justify-center',
      'whitespace-nowrap',
      'rounded-md border border-input bg-background',
      'text-sm',
      'hover:bg-accent hover:text-accent-foreground',
      'focus-ring',
      'disabled:pointer-events-none disabled:opacity-50',
      'transition-colors',
      childFromProps.props.className
    ),
  })
  return childWithClickHandler
}

function CommandMenuTriggerInput({
  className,
  placeholder = 'Search...',
  showShortcut = true,
}: {
  className?: string
  placeholder?: string | React.ReactNode
  showShortcut?: boolean
}) {
  return (
    <CommandMenuTrigger>
      <button
        type="button"
        tabIndex={0}
        className={cn(
          'group cursor-pointer',
          'grow md:min-w-44 xl:min-w-56 h-[30px] rounded-md',
          'pl-1.5 md:pl-2 pr-1',
          'flex items-center justify-between',
          // Match Button default (Connect): opaque popover hover fill, shared control-hover border.
          'bg-transparent text-foreground-lighter border border-strong',
          'hover:bg-popover hover:border-control-hover',
          'focus-ring',
          'transition-colors',
          className
        )}
      >
        <div className="flex items-center space-x-1.5 text-foreground-lighter">
          <Search
            size={16}
            strokeWidth={1.5}
            className="group-hover:text-foreground-light transition-colors"
          />
          <p className="flex text-xs pr-2 text-foreground-muted">{placeholder}</p>
        </div>
        {showShortcut && (
          <span aria-hidden="true">
            <KeyboardShortcut
              keys={['Meta', 'k']}
              className="command-shortcut hidden md:inline-flex h-full border border-default bg-surface-300 text-foreground-lighter shadow-xs shadow-background-surface-100"
            />
          </span>
        )}
      </button>
    </CommandMenuTrigger>
  )
}

interface CommandMenuProps extends PropsWithChildren {
  trigger?: ReactNode
}

function CommandMenu({ children, trigger }: CommandMenuProps) {
  const open = useCommandMenuOpen()
  const setOpen = useSetCommandMenuOpen()

  const isMobile = useBreakpoint('sm')

  const size = useCommandMenuSize()

  const telemetryContext = useCommandMenuTelemetryContext()

  const { ref: contentRef } = useTouchGestures({ toggleOpen: () => setOpen(!open) })

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && open && telemetryContext?.onTelemetry) {
      telemetryContext.onTelemetry({
        action: 'command_menu_closed',
        properties: { app: telemetryContext.app },
        groups: {},
      })
    }
    setOpen(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger}
      <DialogContent
        id="command-menu-dialog-content"
        hideClose
        forceMount
        ref={contentRef}
        onOpenAutoFocus={(e) => isMobile && e.preventDefault()}
        onInteractOutside={() => handleOpenChange(false)}
        onEscapeKeyDown={(e) => {
          e.preventDefault()
          handleOpenChange(false)
        }}
        size={size}
        className={cn(
          'relative flex flex-col my-0 mx-auto rounded-t-lg',
          'focus:outline-none focus-visible:outline-none',
          'h-[85dvh] mt-[15vh] md:max-h-[500px] md:mt-0 left-0 bottom-0 md:bottom-auto',
          '!animate-in !slide-in-from-bottom-[85%] duration-300!',
          'data-[state=closed]:!animate-out data-[state=closed]:!slide-out-to-bottom',
          // Remove defaults set from primitive component
          '!slide-in-from-left-[0%] :!slide-in-from-top-[0%]',
          // Remove defaults set from primitive component
          '!slide-out-to-left-[0%] !slide-out-to-top-[0%]',
          'md:data-[state=open]:!slide-in-from-bottom-[0%] md:data-[state=closed]:!slide-out-to-bottom-[0%]',
          'md:data-[state=open]:!zoom-in-95 md:data-[state=closed]:!zoom-out-95'
        )}
        dialogOverlayProps={{
          className: cn('overflow-hidden flex data-closed:delay-100'),
        }}
      >
        <VisuallyHidden.VisuallyHidden>
          <DialogTitle>Command menu</DialogTitle>
          <DialogDescription>Type a command or search</DialogDescription>
        </VisuallyHidden.VisuallyHidden>
        <ErrorBoundary FallbackComponent={CommandError}>
          <PageSwitch>{children}</PageSwitch>
        </ErrorBoundary>
      </DialogContent>
    </Dialog>
  )
}

export {
  Breadcrumb,
  CommandMenu,
  CommandMenuTrigger,
  CommandMenuTriggerInput,
  CommandWrapper,
  useCommandMenuTriggerClick,
}
