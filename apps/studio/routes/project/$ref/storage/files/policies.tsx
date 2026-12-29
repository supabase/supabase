import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { StoragePolicies } from '@/components/interfaces/Storage/StoragePolicies/StoragePolicies'
import { searchString } from '@/lib/search-params'

const storagePoliciesSearchSchema = z.object({
  search: searchString(),
})

export const Route = createFileRoute('/project/$ref/storage/files/policies')({
  validateSearch: storagePoliciesSearchSchema,
  component: StoragePolicies,
  staticData: {
    storageLayoutTitle: 'Policies',
  },
})
