import { PlusIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { EXPLORER_SECTIONS, type ExplorerResourceType } from './ExplorerLayout.constants'
import {
  useCreateChat,
  useCreateNotebook,
  useCreateSnippet,
} from '@/components/interfaces/Explorer/hooks'
import { SidebarBreadcrumb } from '@/components/layouts/Navigation/SidebarBreadcrumb'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

export const ExplorerNavHeader = ({
  section,
  onBack,
  rootAction,
  sectionAction,
}: {
  section: ExplorerResourceType | undefined
  onBack: () => void
  rootAction?: ReactNode
  /** Rendered before the section's create button, such as a filter. */
  sectionAction?: ReactNode
}) => {
  const label = EXPLORER_SECTIONS.find((entry) => entry.type === section)?.label ?? 'Explorer'

  return (
    <SidebarBreadcrumb
      aria-label="Explorer navigation"
      label={label}
      parent={section ? { label: 'Explorer', onClick: onBack } : undefined}
      action={
        section ? (
          <div className="flex items-center gap-x-1">
            {sectionAction}
            <ExplorerResourceAction type={section} />
          </div>
        ) : (
          rootAction
        )
      }
    />
  )
}

const ExplorerResourceAction = ({ type }: { type: ExplorerResourceType }) => {
  const { createNotebook } = useCreateNotebook()
  const { createChat } = useCreateChat()
  const { createSnippet } = useCreateSnippet()

  return (
    <ButtonTooltip
      size="tiny"
      variant="outline"
      aria-label={`New ${type}`}
      className="size-7 shrink-0 px-0"
      icon={<PlusIcon />}
      tooltip={{ content: { side: 'bottom', text: `New ${type}` } }}
      onClick={() => {
        if (type === 'snippet') void createSnippet()
        if (type === 'notebook') createNotebook()
        if (type === 'chat') createChat()
      }}
    />
  )
}
