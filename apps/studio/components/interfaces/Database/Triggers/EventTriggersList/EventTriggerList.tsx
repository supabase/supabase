import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { includes, sortBy } from 'lodash'
import {
  CheckIcon,
  CopyIcon,
  Edit2Icon,
  EditIcon,
  MoreVerticalIcon,
  TrashIcon,
  XIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from 'ui'

import type { EventTrigger } from './EventTriggerList.utils'
import { isSupabaseRole } from '@/components/interfaces/Database/Roles/Roles.utils'
import { getDatabaseFunctionsHref } from '@/components/interfaces/Database/Triggers/TriggersList/TriggerList.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { TableRowNoResults } from '@/components/ui/TableRowNoResults'
import { splitInternalUrl } from '@/lib/internal-url'

interface EventTriggerListProps {
  filterString: string
  eventTriggers: EventTrigger[]
  ownerFilter: string[]
  canEdit: boolean
  onEditTrigger: (trigger: EventTrigger) => void
  onEditTriggerWithAssistant: (trigger: EventTrigger) => void
  onDuplicateTrigger: (trigger: EventTrigger) => void
  onDeleteTrigger: (trigger: EventTrigger) => void
}

export const EventTriggerList = ({
  filterString,
  eventTriggers,
  ownerFilter,
  canEdit,
  onEditTrigger,
  onEditTriggerWithAssistant,
  onDuplicateTrigger,
  onDeleteTrigger,
}: EventTriggerListProps) => {
  const { ref: projectRef } = useParams()

  const orderedTriggers = useMemo(() => {
    const searchValue = filterString.toLowerCase()
    const ownerFilterSet = new Set(ownerFilter)

    const filteredEventTriggers = eventTriggers.filter((trigger) => {
      const matchesOwner =
        ownerFilterSet.size === 0 ? true : trigger.owner ? ownerFilterSet.has(trigger.owner) : false

      return (
        matchesOwner &&
        (includes(trigger.name.toLowerCase(), searchValue) ||
          includes(trigger.event.toLowerCase(), searchValue) ||
          (trigger.function_name && includes(trigger.function_name.toLowerCase(), searchValue)))
      )
    })

    return sortBy(filteredEventTriggers, (trigger) => trigger.name.toLocaleLowerCase())
  }, [eventTriggers, ownerFilter, filterString])

  if (orderedTriggers.length === 0 && (filterString.length > 0 || ownerFilter.length > 0)) {
    return <TableRowNoResults colSpan={6} search={filterString} />
  }

  return (
    <>
      {orderedTriggers.map((trigger) => {
        const isSystemTrigger = trigger.owner ? isSupabaseRole(trigger.owner) : false
        const canEditTrigger = !isSystemTrigger && canEdit
        const disabledReason = !canEdit
          ? 'You need additional permissions to update event triggers'
          : 'System event triggers cannot be edited'

        return (
          <TableRow key={trigger.oid}>
            <TableCell className="space-x-2">
              {canEditTrigger ? (
                <Button
                  variant="text"
                  onClick={() => onEditTrigger(trigger)}
                  title={trigger.name}
                  className="text-link-table-cell text-left text-sm disabled:opacity-90 disabled:no-underline min-w-0 p-0 hover:bg-transparent font-medium max-w-48 title"
                >
                  {trigger.name}
                </Button>
              ) : (
                <p title={trigger.name} className="truncate text-foreground text-sm font-medium">
                  {trigger.name}
                </p>
              )}
            </TableCell>

            <TableCell>
              <Badge>{trigger.event}</Badge>
            </TableCell>

            <TableCell className="space-x-2">
              {trigger.function_name ? (
                <Link
                  {...splitInternalUrl(
                    getDatabaseFunctionsHref(
                      projectRef,
                      trigger.function_schema,
                      trigger.function_name
                    )
                  )}
                  className="text-link-table-cell block max-w-40 text-foreground-light"
                >
                  {trigger.function_name}
                </Link>
              ) : (
                <p className="truncate text-foreground-light">-</p>
              )}
            </TableCell>

            <TableCell>
              {trigger.tags && trigger.tags.length > 0 ? (
                <div className="flex gap-2 flex-wrap">
                  {trigger.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              ) : (
                <p className="truncate text-foreground-light">-</p>
              )}
            </TableCell>

            <TableCell>
              <div className="flex items-center justify-center">
                {trigger.enabled_mode !== 'DISABLED' ? (
                  <CheckIcon strokeWidth={2} className="text-primary" />
                ) : (
                  <XIcon strokeWidth={2} />
                )}
              </div>
            </TableCell>
            <TableCell className="text-right">
              {canEditTrigger ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      aria-label="More options"
                      className="px-1"
                      icon={<MoreVerticalIcon />}
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="bottom" align="end" className="w-52">
                    <DropdownMenuItem className="space-x-2" onClick={() => onEditTrigger(trigger)}>
                      <Edit2Icon size={14} />
                      <p>Edit trigger</p>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="space-x-2"
                      onClick={() => onEditTriggerWithAssistant(trigger)}
                    >
                      <EditIcon size={14} />
                      <p>Edit with Assistant</p>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="space-x-2"
                      onClick={() => onDuplicateTrigger(trigger)}
                    >
                      <CopyIcon size={14} />
                      <p>Duplicate trigger</p>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="space-x-2"
                      onClick={() => onDeleteTrigger(trigger)}
                    >
                      <TrashIcon stroke="red" size={14} />
                      <p>Delete trigger</p>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <ButtonTooltip
                  disabled
                  className="px-1"
                  icon={<MoreVerticalIcon />}
                  tooltip={{
                    content: {
                      side: 'bottom',
                      text: disabledReason,
                    },
                  }}
                />
              )}
            </TableCell>
          </TableRow>
        )
      })}
    </>
  )
}
