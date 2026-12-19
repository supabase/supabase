import { useLocation } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { BookTextIcon } from 'lucide-react'
import {
  InnerSideMenuCollapsible,
  InnerSideMenuCollapsibleContent,
  InnerSideMenuCollapsibleTrigger,
  InnerSideMenuDataItem,
} from 'ui-patterns/InnerSideMenu'

import { DEFAULT_SECTION_STATE, type SectionState } from './SQLEditorNav.constants'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useLocalStorage } from '@/hooks/misc/useLocalStorage'

const OPTIONS = ['templates', 'examples'] as const

export function ReferenceSnippetsSection() {
  const ref = useProjectRef()
  const href = useLocation({ select: (location) => location.href })

  const [sectionVisibility, setSectionVisibility] = useLocalStorage<SectionState>(
    LOCAL_STORAGE_KEYS.SQL_EDITOR_SECTION_STATE(ref),
    DEFAULT_SECTION_STATE
  )
  const { community: showCommunitySnippets } = sectionVisibility

  function isPageActive(key: string): boolean {
    return href === `/project/${ref}/sql/${key}`
  }

  return (
    <InnerSideMenuCollapsible
      className="px-0"
      open={showCommunitySnippets}
      onOpenChange={(value) => {
        setSectionVisibility({
          ...(sectionVisibility ?? DEFAULT_SECTION_STATE),
          community: value,
        })
      }}
    >
      <InnerSideMenuCollapsibleTrigger title="Reference" />
      <InnerSideMenuCollapsibleContent className="group-data-open:pt-2">
        {OPTIONS.map((pageId) => {
          const active = isPageActive(pageId)
          return (
            <InnerSideMenuDataItem
              key={pageId}
              title={pageId === 'templates' ? 'Templates' : 'Examples'}
              isActive={active}
              isOpened={false}
              href={`/project/${ref}/sql/${pageId}`}
              className="capitalize"
            >
              <BookTextIcon size={16} className="text-foreground-muted" />
              {pageId}
            </InnerSideMenuDataItem>
          )
        })}
      </InnerSideMenuCollapsibleContent>
    </InnerSideMenuCollapsible>
  )
}
