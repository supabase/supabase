import { useQuery } from '@tanstack/react-query'
import { LayersIcon } from 'lucide-react'
import { DropdownMenuItem } from 'ui'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { partitionCountQueryOptions } from '@/data/entity-types/partition-count-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { pluralize } from '@/lib/helpers'

interface ViewPartitionsProps {
  /** Id of the partitioned table */
  id: number
  name: string
  onViewPartitions: (id: number) => void
}

// Shares its cache entry with the Table Editor's partition count, and with each other
// Keeps the query state so callers can tell "no partitions" apart from pending or failed counts
const usePartitionCount = (id: number) => {
  const { data: project } = useSelectedProjectQuery()
  return useQuery(
    partitionCountQueryOptions({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      id,
    })
  )
}

export const ViewPartitionsButton = ({ id, name, onViewPartitions }: ViewPartitionsProps) => {
  const { data: count, isPending } = usePartitionCount(id)

  // Avoid flashing the button in/out while the count loads
  if (isPending) return null
  // A failed count shouldn't block navigation, so fall back to a button without the number
  if (count === undefined) {
    return (
      <ButtonTooltip
        variant="text"
        className="h-6 w-6 shrink-0 px-0 text-foreground-lighter"
        aria-label={`View partitions of ${name}`}
        icon={<LayersIcon />}
        tooltip={{ content: { side: 'bottom', text: 'View partitions' } }}
        onClick={() => onViewPartitions(id)}
      />
    )
  }
  if (count === 0) return null

  const label = `View ${count} ${pluralize(count, 'partition')}`

  return (
    <ButtonTooltip
      variant="text"
      className="h-6 shrink-0 py-0 px-1 space-x-1 text-foreground-lighter"
      aria-label={`${label} of ${name}`}
      iconRight={<LayersIcon />}
      tooltip={{ content: { side: 'bottom', text: label } }}
      onClick={() => onViewPartitions(id)}
    >
      {count}
    </ButtonTooltip>
  )
}

export const ViewPartitionsMenuItem = ({
  id,
  onViewPartitions,
}: Omit<ViewPartitionsProps, 'name'>) => {
  const { data: count, isPending } = usePartitionCount(id)
  // Hide while loading or when there are none; a failed count keeps navigation available
  if (isPending || count === 0) return null

  return (
    <DropdownMenuItem className="flex items-center space-x-2" onClick={() => onViewPartitions(id)}>
      <LayersIcon size={12} />
      <p>View partitions</p>
    </DropdownMenuItem>
  )
}
