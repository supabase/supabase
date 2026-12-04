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
const usePartitionCount = (id: number) => {
  const { data: project } = useSelectedProjectQuery()
  const { data } = useQuery(
    partitionCountQueryOptions({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      id,
    })
  )
  return data ?? 0
}

export const ViewPartitionsButton = ({ id, name, onViewPartitions }: ViewPartitionsProps) => {
  const count = usePartitionCount(id)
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
  const count = usePartitionCount(id)
  if (count === 0) return null

  return (
    <DropdownMenuItem className="flex items-center space-x-2" onClick={() => onViewPartitions(id)}>
      <LayersIcon size={12} />
      <p>View partitions</p>
    </DropdownMenuItem>
  )
}
