import { Button } from 'ui'
import { InnerSideBarEmptyPanel } from 'ui-patterns/InnerSideMenu'

interface TableMenuFilterEmptyStateProps {
  hasNoVisibleTypes: boolean
  onResetFilters: () => void
}

export const TableMenuFilterEmptyState = ({
  hasNoVisibleTypes,
  onResetFilters,
}: TableMenuFilterEmptyStateProps) => {
  return (
    <InnerSideBarEmptyPanel
      title="No results based on filters"
      description={
        hasNoVisibleTypes
          ? 'All entity types are hidden.'
          : 'No tables or views match the selected types.'
      }
      className="mx-4"
    >
      <Button onClick={onResetFilters} className="mt-2">
        Reset filters
      </Button>
    </InnerSideBarEmptyPanel>
  )
}
