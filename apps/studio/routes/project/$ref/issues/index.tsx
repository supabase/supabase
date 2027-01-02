import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { IssuesOverview } from '@/components/interfaces/Issues/IssuesOverview'
import { searchString } from '@/lib/search-params'

const issuesIndexSearchSchema = z.object({
  id: searchString(),
  preset: searchString(),
})

export const Route = createFileRoute('/project/$ref/issues/')({
  validateSearch: issuesIndexSearchSchema,
  component: IssuesOverview,
})
