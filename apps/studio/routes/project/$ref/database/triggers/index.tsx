import { createFileRoute, Navigate } from '@tanstack/react-router'
import { z } from 'zod'

import { searchBoolean, searchString, searchStringArray } from '@/lib/search-params'

const triggersIndexSearchSchema = z.object({
  search: searchString(),
  tables: searchStringArray(undefined, { acceptLegacyJson: true }),
  new: searchBoolean(),
  edit: searchString(),
  duplicate: searchString(),
  delete: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/triggers/')({
  validateSearch: triggersIndexSearchSchema,
  component: DatabaseTriggersIndexPage,
})

function DatabaseTriggersIndexPage() {
  const { ref } = Route.useParams()

  return (
    <Navigate to="/project/$ref/database/triggers/data" params={{ ref }} search={true} replace />
  )
}
