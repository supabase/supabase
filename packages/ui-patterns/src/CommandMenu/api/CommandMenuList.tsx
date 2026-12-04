'use client'

import { forwardRef, useRef } from 'react'
import { cn, CommandList, ScrollBar, ScrollRoot, ScrollViewport } from 'ui'

import { CommandMenuEmpty } from '../internal/CommandMenuEmpty'
import { CommandMenuGroup } from '../internal/CommandMenuGroup'
import { CommandMenuItem } from '../internal/CommandMenuItem'
import { useCommands } from './hooks/commandsHooks'
import { useQuery } from './hooks/queryHooks'
import { sortSectionsByRelevance } from './sortSectionsByRelevance'
import { TextHighlighter } from './TextHighlighter'

type CommandMenuListProps = React.ComponentPropsWithoutRef<typeof CommandList>

// Named so its type doesn't expand into ui-sdk types this package can't refer to.
const CommandMenuList: React.ForwardRefExoticComponent<
  CommandMenuListProps & React.RefAttributes<React.ElementRef<typeof CommandList>>
> = forwardRef<React.ElementRef<typeof CommandList>, CommandMenuListProps>(
  ({ className, ...props }, ref) => {
    const commandSections = useCommands()
    const query = useQuery()

    const innerRef = useRef<HTMLDivElement | undefined>(undefined)
    const setInnerRef = (elem: HTMLDivElement) => (innerRef.current = elem)

    const setRef = (elem: HTMLDivElement) => {
      if (ref) typeof ref === 'function' ? ref(elem) : (ref.current = elem)
      setInnerRef(elem)
    }

    return (
      <ScrollRoot className="flex flex-col">
        <ScrollViewport>
          <CommandList
            ref={setRef}
            className={cn('max-h-none overflow-visible bg-transparent', className)}
            {...props}
          >
            <CommandMenuEmpty listRef={innerRef}>No results found.</CommandMenuEmpty>
            {sortSectionsByRelevance(commandSections, query).map((section) => {
              if (section.commands.every((command) => command.defaultHidden) && !query) return null

              return (
                <CommandMenuGroup
                  key={section.id}
                  heading={section.name}
                  forceMount={section.forceMount}
                >
                  {section.commands
                    .filter((command) => !command.defaultHidden || query)
                    .map((command) => (
                      <CommandMenuItem key={command.id} command={command} section={section.name}>
                        <TextHighlighter>{command.name}</TextHighlighter>
                      </CommandMenuItem>
                    ))}
                </CommandMenuGroup>
              )
            })}
          </CommandList>
        </ScrollViewport>
        <ScrollBar className="w-1.5 pr-0.5 before:right-0.5" />
      </ScrollRoot>
    )
  }
)
CommandMenuList.displayName = 'CommandMenuList'

export { CommandMenuList }
