import { MessageSquareIcon, NotebookTextIcon, TrashIcon } from 'lucide-react'
import { type CSSProperties, type ReactNode } from 'react'
import { cn, ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from 'ui'

import { NESTED_ROW_PADDING, rowClassName } from './ExplorerLayout.constants'
import { DynamicLink } from '@/components/ui/DynamicLink'

const TYPE_ICONS = { notebook: NotebookTextIcon, chat: MessageSquareIcon }

type ExplorerNavItemProps = {
  href: string
  name: string
  description?: string
  /** Rendered at the end of the row, after the description. */
  suffix?: ReactNode
  isActive?: boolean
  /** Indents the row under a folder, lining its icon up with the folder's. */
  isNested?: boolean
  style?: CSSProperties
  onDoubleClick: () => void
} & (
  | {
      /** A notebook or chat row: the type's icon and a context menu that offers Delete. */
      type: 'notebook' | 'chat'
      onSelectDelete: () => void
    }
  | {
      /** A row that brings its own icon and context menu items. */
      icon: ReactNode
      contextMenuItems: ReactNode
    }
)

export const ExplorerNavItem = ({
  href,
  name,
  description,
  suffix,
  isActive = false,
  isNested = false,
  style,
  onDoubleClick,
  ...variant
}: ExplorerNavItemProps) => {
  let icon: ReactNode
  let menuItems: ReactNode
  if ('type' in variant) {
    const TypeIcon = TYPE_ICONS[variant.type]
    icon = <TypeIcon size={14} className={cn('shrink-0', isActive && 'text-foreground')} />
    menuItems = (
      <ContextMenuItem className="gap-x-2" onSelect={variant.onSelectDelete}>
        <TrashIcon size={14} />
        <span>Delete {variant.type}</span>
      </ContextMenuItem>
    )
  } else {
    icon = variant.icon
    menuItems = variant.contextMenuItems
  }

  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild>
        <DynamicLink
          href={href}
          className={cn(rowClassName(isActive), isNested && NESTED_ROW_PADDING)}
          style={style}
          onDoubleClick={onDoubleClick}
        >
          {icon}
          <span className="flex-1 truncate text-left">{name}</span>
          {!!description && (
            <span className="shrink-0 text-xs text-foreground-lighter">{description}</span>
          )}
          {suffix}
        </DynamicLink>
      </ContextMenuTrigger>
      <ContextMenuContent>{menuItems}</ContextMenuContent>
    </ContextMenu>
  )
}
