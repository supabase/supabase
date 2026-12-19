import { useHotkey } from '@tanstack/react-hotkeys'
import { FilterIcon } from 'lucide-react'
import { VisuallyHidden } from 'radix-ui'
import { useRef } from 'react'
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import { useMediaQuery } from '../hooks/useMediaQuery'
import { Kbd } from '../primitives/Kbd'
import { DataTableFilterControls } from './DataTableFilterControls'
import { UserLogFilterControl } from '@/components/interfaces/UnifiedLogs/components/UserLogFilterControl'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

export function DataTableFilterControlsDrawer() {
  const triggerButtonRef = useRef<HTMLButtonElement>(null)
  const isMobile = useMediaQuery('(max-width: 640px)')

  // The trigger button only holds the ref on mobile. On desktop, UnifiedLogs
  // registers this hotkey to toggle the filter sidebar instead.
  useHotkey(
    appHotkeys['data-table.toggle-filters'],
    () => {
      triggerButtonRef.current?.click()
    },
    { enabled: isMobile }
  )

  return (
    <Drawer>
      <Tooltip>
        <TooltipTrigger asChild>
          <DrawerTrigger asChild>
            <Button
              size="tiny"
              variant="text"
              icon={<FilterIcon />}
              className="w-[26px]"
              ref={isMobile ? triggerButtonRef : null}
              aria-label="Open filters"
            />
          </DrawerTrigger>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>
            Toggle controls with{' '}
            <Kbd className="ml-1 text-muted-foreground group-hover:text-accent-foreground">
              <span className="mr-1">⌘</span>
              <span>B</span>
            </Kbd>
          </p>
        </TooltipContent>
      </Tooltip>
      <DrawerContent className="max-h-[calc(100dvh-4rem)]">
        <VisuallyHidden.VisuallyHidden>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Adjust your table filters</DrawerDescription>
          </DrawerHeader>
        </VisuallyHidden.VisuallyHidden>
        <div className="px-4 flex-1 overflow-y-auto">
          <DataTableFilterControls itemsAfter={{ level: <UserLogFilterControl /> }} />
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline" className="w-full">
              Close
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
