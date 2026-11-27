import { Link } from '@tanstack/react-router'
import { Edit2Icon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Menu,
} from 'ui'

import { ContentBase } from '@/data/content/content-query'
import {
  FGA_PERMISSIONS,
  useAsyncCheckUserContentPermissions,
} from '@/hooks/misc/useCheckPermissionsV2'
import { splitInternalUrl } from '@/lib/internal-url'
import { useProfile } from '@/lib/profile'
import type { Dashboards } from '@/types'

interface ReportMenuItemProps {
  item: {
    id?: string
    name: string
    description: string
    key: string
    url: string
    hasDropdownActions: boolean
    report: ContentBase & {
      type: 'report'
      content: Dashboards.Content
    }
  }
  pageKey: string
  onSelectEdit: () => void
  onSelectDelete: () => void
}

export const ObservabilityMenuItem = ({
  item,
  pageKey,
  onSelectEdit,
  onSelectDelete,
}: ReportMenuItemProps) => {
  const { profile } = useProfile()
  const { can: canUpdateCustomReport } = useAsyncCheckUserContentPermissions(
    FGA_PERMISSIONS.PROJECT.SNIPPETS_WRITE,
    {
      mode: 'existing',
      type: 'report',
      visibility: item.report.visibility,
      ownerId: item.report.owner_id,
      subjectId: profile?.id,
    }
  )

  const menuItem = (
    <Menu.Item active={item.key === pageKey} className="pr-2.5">
      <div className="flex w-full items-center justify-between gap-1">
        <p className="truncate w-full">{item.name}</p>

        {canUpdateCustomReport && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="More actions"
                variant="text"
                className="px-0.5 h-[20px] opacity-50 hover:opacity-100"
                icon={<MoreVerticalIcon size={12} strokeWidth={2} />}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44 *:gap-x-2">
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!item.id) return
                  onSelectEdit()
                }}
              >
                <Edit2Icon size={12} />
                <div>Rename report</div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!item.id) return
                  onSelectDelete()
                }}
              >
                <TrashIcon size={12} />
                <div>Delete report</div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Menu.Item>
  )

  return (
    <Link key={item.key + '-menukey'} {...splitInternalUrl(item.url)} className="block">
      {menuItem}
    </Link>
  )
}
