import { isNull, partition } from 'lodash'
import { AlertCircleIcon, SearchIcon } from 'lucide-react'
import { useCallback, useRef } from 'react'
import { Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { ExtensionRow } from './ExtensionRow'
import { HIDDEN_EXTENSIONS, SEARCH_TERMS } from './Extensions.constants'
import InformationBox from '@/components/ui/InformationBox'
import { NoSearchResults } from '@/components/ui/NoSearchResults'
import { useDatabaseExtensionsQuery } from '@/data/database-extensions/database-extensions-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUrlSearchInput } from '@/hooks/misc/useUrlSearchInput'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useQueryState } = createQueryHooks('/project/$ref/database/extensions')

export const Extensions = () => {
  const { data: project } = useSelectedProjectQuery()
  const [filterString = '', setFilter] = useQueryState('filter')

  const setFilterString = useCallback((value: string) => setFilter(value || undefined), [setFilter])
  const [searchInput, setSearchInput] = useUrlSearchInput(filterString, setFilterString)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search extensions' }
  )

  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, () => {
    setFilterString('')
  })

  const { data = [], isPending: isLoading } = useDatabaseExtensionsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  const visibleExtensions = data.filter((ext) => !HIDDEN_EXTENSIONS.includes(ext.name))
  const extensions =
    filterString.length === 0
      ? visibleExtensions
      : visibleExtensions.filter((ext) => {
          const nameMatchesSearch = ext.name.toLowerCase().includes(filterString.toLowerCase())
          const searchTermsMatchesSearch = (SEARCH_TERMS[ext.name] || []).some((x) =>
            x.includes(filterString.toLowerCase())
          )
          return nameMatchesSearch || searchTermsMatchesSearch
        })
  const [enabledExtensions, disabledExtensions] = partition(
    extensions,
    (ext) => !isNull(ext.installed_version)
  )

  const { can: canUpdateExtensions, isSuccess: isPermissionsLoaded } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_WRITE
  )

  return (
    <>
      <div className="w-full lg:w-56 mb-4">
        <Input
          ref={searchInputRef}
          size="tiny"
          icon={<SearchIcon />}
          placeholder="Search for an extension"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onClear={() => setSearchInput('')}
          onKeyDown={onSearchInputEscape(searchInput, setSearchInput)}
        />
      </div>

      {isPermissionsLoaded && !canUpdateExtensions && (
        <InformationBox
          icon={<AlertCircleIcon className="text-foreground-light" size={18} strokeWidth={2} />}
          title="You need additional permissions to update database extensions"
        />
      )}

      {isLoading ? (
        <GenericSkeletonLoader />
      ) : (
        <Card>
          <Table containerProps={{ stickyLastColumn: true }}>
            <TableHeader>
              <TableRow>
                <TableHead key="name">Name</TableHead>
                <TableHead key="version" className="w-28">
                  Version
                </TableHead>
                <TableHead key="schema">Schema</TableHead>
                <TableHead key="description" className="min-w-80">
                  Description
                </TableHead>
                <TableHead key="used-by">Used by</TableHead>
                <TableHead key="links">Links</TableHead>
                <TableHead key="enabled" className="px-0">
                  <div className="bg-200! px-4 w-full h-full flex items-center border-l">
                    Enabled
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...enabledExtensions, ...disabledExtensions].map((extension) => (
                <ExtensionRow key={extension.name} extension={extension} />
              ))}
              {extensions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <NoSearchResults
                      className="border-none p-0! bg-transparent"
                      searchString={filterString}
                      onResetFilter={() => setFilterString('')}
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  )
}
