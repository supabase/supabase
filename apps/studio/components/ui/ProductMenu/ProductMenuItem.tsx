import { Badge, Button, Menu } from 'ui'

import { ProductMenuGroupItem } from './ProductMenu.types'
import { DynamicLink } from '@/components/ui/DynamicLink'
import {
  UnavailableNavHoverCard,
  usePageUnavailableReason,
} from '@/components/ui/ProjectCapability/UnavailableNavHoverCard'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'

interface ProductMenuItemProps {
  item: ProductMenuGroupItem
  isActive: boolean
  target?: '_blank' | '_self'
  hoverText?: string
  onClick?: () => void
}

export const ProductMenuItem = ({
  item,
  isActive,
  target = '_self',
  hoverText = '',
  onClick,
}: ProductMenuItemProps) => {
  const {
    name = '',
    url = '',
    icon,
    rightIcon,
    isExternal,
    label,
    disabled,
    shortcutId,
    isLoading,
  } = item
  const unavailableReason = usePageUnavailableReason(url && !isExternal ? url : undefined)

  const menuItem = (
    <Menu.Item icon={icon} active={isActive} onClick={onClick}>
      <div className="flex w-full items-center justify-between gap-1">
        <div
          className="flex items-center gap-1 min-w-0 flex-1"
          title={
            shortcutId ? undefined : hoverText ? hoverText : typeof name === 'string' ? name : ''
          }
        >
          <span className="truncate flex-1 min-w-0">{name}</span>
          {label !== undefined && (
            <Badge
              className="shrink-0"
              variant={label.toLowerCase() === 'new' ? 'success' : 'warning'}
            >
              {label}
            </Badge>
          )}
        </div>
        {rightIcon && <div>{rightIcon}</div>}
      </div>
    </Menu.Item>
  )

  // When data necessary to check whether an item should be disabled is not yet available, override the styles to avoid
  // showing the disabled state just for a moment
  if (isLoading) {
    return <div className="pointer-events-none">{menuItem}</div>
  }

  if (disabled) {
    return <div className="opacity-50 pointer-events-none">{menuItem}</div>
  }

  if (unavailableReason !== undefined) {
    return (
      <UnavailableNavHoverCard label={name} url={url}>
        <div className="opacity-50 pointer-events-none">{menuItem}</div>
      </UnavailableNavHoverCard>
    )
  }

  if (url) {
    if (isExternal) {
      const externalLink = (
        <Button asChild block className="justify-start!" variant="text" size="small" icon={icon}>
          <a href={url} target="_blank" rel="noreferrer">
            {name}
          </a>
        </Button>
      )

      return shortcutId ? (
        <ShortcutTooltip
          label={shortcutId.startsWith('nav.advisors-') ? `Go to ${name}` : undefined}
          shortcutId={shortcutId}
          side="right"
          delayDuration={1000}
        >
          {externalLink}
        </ShortcutTooltip>
      ) : (
        externalLink
      )
    }

    const link = (
      <DynamicLink href={url} className="group block" target={target} onClick={onClick}>
        {menuItem}
      </DynamicLink>
    )

    return shortcutId ? (
      <ShortcutTooltip
        label={shortcutId.startsWith('nav.advisors-') ? `Go to ${name}` : undefined}
        shortcutId={shortcutId}
        side="right"
        delayDuration={1000}
      >
        {link}
      </ShortcutTooltip>
    ) : (
      link
    )
  }

  return menuItem
}
