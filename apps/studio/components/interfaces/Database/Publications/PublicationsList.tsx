import type { PGPublication } from '@supabase/pg-meta'
import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { InfoIcon, SearchIcon } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  Card,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { Input } from 'ui-patterns/DataInputs/Input'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { PublicationSkeleton } from './PublicationSkeleton'
import { AlertError } from '@/components/ui/AlertError'
import { NoSearchResults } from '@/components/ui/NoSearchResults'
import { useDatabasePublicationsQuery } from '@/data/database-publications/database-publications-query'
import {
  useDatabasePublicationUpdateMutation,
  type DatabasePublicationUpdateVariables,
} from '@/data/database-publications/database-publications-update-mutation'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUrlSearchInput } from '@/hooks/misc/useUrlSearchInput'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

interface PublicationEvent {
  event: 'Insert' | 'Update' | 'Delete' | 'Truncate'
  key: 'publish_insert' | 'publish_update' | 'publish_delete' | 'publish_truncate'
}

const publicationEvents: PublicationEvent[] = [
  { event: 'Insert', key: 'publish_insert' },
  { event: 'Update', key: 'publish_update' },
  { event: 'Delete', key: 'publish_delete' },
  { event: 'Truncate', key: 'publish_truncate' },
]

const { useQueryState } = createQueryHooks('/project/$ref/database/publications/')

export const PublicationsList = () => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()

  const [filterString = '', setSearch] = useQueryState('search')

  const setFilterString = useCallback((value: string) => setSearch(value || undefined), [setSearch])
  const [searchInput, setSearchInput] = useUrlSearchInput(filterString, setFilterString)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search publications' }
  )

  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, () => setFilterString(''))

  const {
    data = [],
    error,
    isPending: isLoading,
    isSuccess,
    isError,
  } = useDatabasePublicationsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  const { mutate: updatePublications } = useDatabasePublicationUpdateMutation({
    onSuccess: () => {
      toast.success('Successfully updated event')
      setToggleListenEventValue(null)
    },
  })

  const { can: canUpdatePublications, isSuccess: isPermissionsLoaded } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_WRITE
  )

  const publications = (
    filterString.length === 0
      ? data
      : data.filter((publication) => publication.name.includes(filterString))
  ).sort((a, b) => a.id - b.id)

  const [toggleListenEventValue, setToggleListenEventValue] = useState<{
    publication: PGPublication
    event: PublicationEvent
  } | null>(null)

  const toggleListenEvent = async () => {
    if (!toggleListenEventValue || !project) return

    const { publication, event } = toggleListenEventValue
    const payload: DatabasePublicationUpdateVariables = {
      projectRef: project.ref,
      connectionString: project.connectionString,
      id: publication.id,
    }
    payload[event.key] = !publication[event.key]
    updatePublications(payload)
  }

  return (
    <>
      <Input
        ref={searchInputRef}
        size="tiny"
        icon={<SearchIcon />}
        containerClassName="w-full lg:w-52"
        placeholder="Search for a publication"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        onClear={() => setSearchInput('')}
        onKeyDown={onSearchInputEscape(searchInput, setSearchInput)}
      />

      {isPermissionsLoaded && !canUpdatePublications && (
        <Admonition
          type="note"
          description="You need additional permissions to update database publications"
        />
      )}

      <div className="w-full overflow-hidden overflow-x-auto">
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>System ID</TableHead>
                <TableHead>Insert</TableHead>
                <TableHead>Update</TableHead>
                <TableHead>Delete</TableHead>
                <TableHead>Truncate</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 2 }).map((_, i) => <PublicationSkeleton key={i} index={i} />)}

              {isError && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <AlertError error={error} subject="Failed to retrieve publications" />
                  </TableCell>
                </TableRow>
              )}

              {!isLoading && publications.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <NoSearchResults
                      searchString={filterString}
                      onResetFilter={() => setFilterString('')}
                      className="border-none !p-0"
                    />
                  </TableCell>
                </TableRow>
              )}

              {isSuccess &&
                publications.map((x) => (
                  <TableRow key={x.name}>
                    <TableCell>
                      <div className="flex items-center gap-x-2">
                        {x.name}
                        {/* [Joshen] Making this tooltip very specific for these 2 publications */}
                        {['supabase_realtime', 'supabase_realtime_messages_publication'].includes(
                          x.name
                        ) && (
                          <Tooltip>
                            <TooltipTrigger>
                              <InfoIcon size={14} className="text-foreground-light" />
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                              {x.name === 'supabase_realtime'
                                ? 'Managed by Supabase and handles Postgres changes'
                                : x.name === 'supabase_realtime_messages_publication'
                                  ? 'Managed by Supabase and handles broadcasts from the database'
                                  : undefined}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{x.id}</TableCell>
                    {publicationEvents.map((event) => (
                      <TableCell key={event.key}>
                        <Switch
                          aria-label={`${event.event} for ${x.name}`}
                          size="small"
                          checked={x[event.key]}
                          disabled={!canUpdatePublications}
                          onClick={() => {
                            setToggleListenEventValue({ publication: x, event })
                          }}
                        />
                      </TableCell>
                    ))}
                    <TableCell>
                      <div className="flex justify-end">
                        <Button asChild style={{ paddingTop: 3, paddingBottom: 3 }}>
                          <Link
                            to="/project/$ref/database/publications/$id"
                            params={{ ref: ref ?? '_', id: String(x.id) }}
                          >
                            {x.tables === null
                              ? 'All tables'
                              : `${x.tables.length} ${x.tables.length === 1 ? 'table' : 'tables'}`}
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      <ConfirmationModal
        visible={toggleListenEventValue !== null}
        title={`Confirm to toggle sending ${toggleListenEventValue?.event.event.toLowerCase()} events`}
        confirmLabel="Confirm"
        confirmLabelLoading="Updating"
        onCancel={() => setToggleListenEventValue(null)}
        onConfirm={() => {
          toggleListenEvent()
        }}
      >
        <p className="text-sm text-foreground-light">
          Are you sure you want to{' '}
          {toggleListenEventValue?.publication[toggleListenEventValue.event.key] ? (
            <span>stop</span>
          ) : (
            <span>start</span>
          )}{' '}
          <span>sending</span> {toggleListenEventValue?.event.event.toLowerCase()}{' '}
          <span>events for</span> {toggleListenEventValue?.publication.name}
          <span>?</span>
        </p>
      </ConfirmationModal>
    </>
  )
}
