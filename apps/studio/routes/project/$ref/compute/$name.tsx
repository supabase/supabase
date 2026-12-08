import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { z } from 'zod'

import {
  COMPUTE_INSTANCE_TABS,
  ComputeInstanceDetail,
  type ComputeInstanceTab,
} from '@/components/interfaces/Compute/ComputeInstanceDetail/ComputeInstanceDetail'
import { searchEnum } from '@/lib/search-params'

const COMPUTE_INSTANCE_SEARCH_DEFAULTS = {
  tab: 'overview' as ComputeInstanceTab,
}

const computeInstanceSearchSchema = z.object({
  tab: searchEnum(COMPUTE_INSTANCE_TABS, COMPUTE_INSTANCE_SEARCH_DEFAULTS.tab),
})

export const Route = createFileRoute('/project/$ref/compute/$name')({
  validateSearch: computeInstanceSearchSchema,
  search: {
    middlewares: [stripSearchParams(COMPUTE_INSTANCE_SEARCH_DEFAULTS)],
  },
  component: ComputeInstanceDetail,
  staticData: {
    computeLayoutTitle: 'Instance',
  },
})
