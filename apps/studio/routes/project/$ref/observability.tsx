import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'
import { z } from 'zod'

import ObservabilityLayout from '@/components/layouts/ObservabilityLayout/ObservabilityLayout'
import { reportDateRangeSearchFields } from '@/hooks/misc/useReportDateRange'
import { searchBoolean } from '@/lib/search-params'

const observabilitySearchSchema = z.object({
  ...reportDateRangeSearchFields,
  newReport: searchBoolean(),
})

export const Route = createFileRoute('/project/$ref/observability')({
  validateSearch: observabilitySearchSchema,
  component: ObservabilityShell,
})

function ObservabilityShell() {
  const title = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData.observabilityLayoutTitle ?? '',
  })

  return (
    <ObservabilityLayout title={title}>
      <Outlet />
    </ObservabilityLayout>
  )
}
