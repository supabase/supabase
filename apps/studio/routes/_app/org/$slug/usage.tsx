import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { Usage } from '@/components/interfaces/Organization/Usage/Usage'
import { searchString } from '@/lib/search-params'

const usageSearchSchema = z.object({
  projectRef: searchString(),
  branchRef: searchString(),
})

export const Route = createFileRoute('/_app/org/$slug/usage')({
  validateSearch: usageSearchSchema,
  component: Usage,
  staticData: {
    orgLayoutTitle: 'Usage',
  },
})
