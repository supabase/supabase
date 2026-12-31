import { useVirtualizer } from '@tanstack/react-virtual'
import { ChevronUpIcon, SearchIcon, XIcon } from 'lucide-react'
import {
  forwardRef,
  useEffect,
  useEffectEvent,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import {
  Button,
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { StoragePoliciesBucketRow } from './StoragePoliciesBucketRow'
import StoragePoliciesPlaceholder from './StoragePoliciesPlaceholder'
import type { Policy } from '@/components/interfaces/Database/Policies/PolicyTableRow/PolicyTableRow.utils'
import { useMainScrollContainer } from '@/components/layouts/MainScrollContainerContext'
import { NoSearchResults } from '@/components/ui/NoSearchResults'
import { type Bucket } from '@/data/storage/buckets-query'

export type SelectBucketPolicyForAction = {
  addPolicy: (bucketName?: string, table?: string) => void
  editPolicy: (policy: Policy, bucketName?: string, table?: string) => void
  deletePolicy: (policy: Policy) => void
}

type BucketsPoliciesProps = {
  buckets: { bucket: Bucket; policies: Policy[] }[]
  search?: string
  debouncedSearch?: string
  isPlaceholderData?: boolean
  setSearch: (search: string) => void
  actions: SelectBucketPolicyForAction
  pagination: {
    hasNextPage: boolean
    isFetchingNextPage: boolean
    fetchNextPage: () => void
  }
}

export const BucketsPolicies = ({
  buckets,
  search,
  debouncedSearch,
  isPlaceholderData = false,
  setSearch,
  actions,
  pagination,
}: BucketsPoliciesProps): ReactNode => {
  const [expanded, setExpanded] = useState(true)

  const showEmptyState = buckets.length === 0 && !search && !debouncedSearch && !isPlaceholderData
  const showSearchInput = !showEmptyState
  const showNoSearchResults = buckets.length === 0 && !!search && !isPlaceholderData
  const showPendingResults = buckets.length === 0 && !showEmptyState && !showNoSearchResults

  return (
    <PageSection>
      <Collapsible open={expanded} onOpenChange={setExpanded}>
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Buckets</PageSectionTitle>
            <PageSectionDescription>
              Write policies for each bucket to control access to the bucket and its contents
            </PageSectionDescription>
          </PageSectionSummary>
          <CollapsibleTrigger
            aria-label="Toggle bucket list"
            className={cn(
              'rounded-md p-1 text-foreground-light hover:text-foreground',
              'focus-ring'
            )}
          >
            <ChevronUpIcon size={14} className={cn(!expanded && 'rotate-180', 'transition')} />
          </CollapsibleTrigger>
        </PageSectionMeta>
        <CollapsibleContent>
          <PageSectionContent className="mt-6">
            {showEmptyState && <StoragePoliciesPlaceholder />}

            {showSearchInput && (
              <div className="mb-4">
                <Input
                  size="tiny"
                  placeholder="Filter buckets"
                  className="block"
                  containerClassName="w-full lg:w-52"
                  value={search || ''}
                  onChange={(e) => {
                    const str = e.target.value
                    setSearch(str)
                  }}
                  icon={<SearchIcon />}
                  actions={
                    search ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="tiny"
                            variant="text"
                            className="p-0 h-5 w-5"
                            icon={<XIcon />}
                            onClick={() => setSearch('')}
                            aria-label="Clear search"
                            // Tooltip repeats the label; screen readers would read it twice
                            aria-describedby={undefined}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Clear search</TooltipContent>
                      </Tooltip>
                    ) : null
                  }
                />
              </div>
            )}

            {showNoSearchResults && (
              <NoSearchResults searchString={search} onResetFilter={() => setSearch('')} />
            )}

            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {showPendingResults ? 'Loading buckets...' : ''}
            </p>

            {showPendingResults && (
              <div className="pb-4" aria-busy="true">
                <ShimmeringLoader />
              </div>
            )}

            {buckets.length > 0 && (
              <BucketsPoliciesVirtualizedList
                items={buckets}
                actions={actions}
                pagination={pagination}
              />
            )}
          </PageSectionContent>
        </CollapsibleContent>
      </Collapsible>
    </PageSection>
  )
}

type BucketsPoliciesVirtualizedListProps = {
  items: { bucket: Bucket; policies: Policy[] }[]
  actions: SelectBucketPolicyForAction
  pagination: BucketsPoliciesProps['pagination']
}

const BucketsPoliciesVirtualizedList = ({
  items,
  actions,
  pagination,
}: BucketsPoliciesVirtualizedListProps) => {
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = pagination

  const itemCount = hasNextPage ? items.length + 1 : items.length

  const scrollElement = useMainScrollContainer()
  const virtualizer = useVirtualizer({
    count: itemCount,
    estimateSize: () => 129,
    overscan: 5,
    getItemKey: (index) => items[index]?.bucket.name ?? `bucket-${index}`,
    getScrollElement: () => scrollElement,
  })

  const virtualItems = virtualizer.getVirtualItems()
  const lastItem = virtualItems[virtualItems.length - 1]

  const fetchNext = useEffectEvent(() => {
    if (lastItem && lastItem.index >= items.length - 1 && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  })
  useEffect(() => {
    fetchNext()
  }, [lastItem])

  return (
    <div
      style={{
        height: `${virtualizer.getTotalSize()}px`,
        width: '100%',
        position: 'relative',
      }}
    >
      {virtualItems.map((virtualRow) => {
        const isLoaderRow = virtualRow.index > items.length - 1
        const commonStyle = {
          position: 'absolute' as const,
          top: 0,
          left: 0,
          width: '100%',
          transform: `translateY(${virtualRow.start}px)`,
        }

        if (isLoaderRow) {
          return (
            <BucketsPoliciesLoader
              key={`loader-${virtualRow.index}`}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
              className="pb-4"
              style={commonStyle}
            />
          )
        }

        const item = items[virtualRow.index]
        if (!item) return null

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            className="pb-4"
            style={commonStyle}
          >
            <StoragePoliciesBucketRow
              table="objects"
              label={item.bucket.name}
              bucket={item.bucket}
              policies={item.policies}
              onSelectPolicyAdd={actions.addPolicy}
              onSelectPolicyEdit={actions.editPolicy}
              onSelectPolicyDelete={actions.deletePolicy}
            />
          </div>
        )
      })}
    </div>
  )
}

type BucketsPoliciesLoaderProps = HTMLAttributes<HTMLDivElement>

const BucketsPoliciesLoader = forwardRef<HTMLDivElement, BucketsPoliciesLoaderProps>(
  (props: BucketsPoliciesLoaderProps, ref) => (
    <div ref={ref} {...props}>
      <p className="sr-only">Loading more...</p>
      <ShimmeringLoader />
    </div>
  )
)
BucketsPoliciesLoader.displayName = 'BucketsPoliciesLoader'
