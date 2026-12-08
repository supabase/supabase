import {
  createFileRoute,
  Outlet,
  retainSearchParams,
  stripSearchParams,
} from '@tanstack/react-router'
import { z } from 'zod'

import { ISSUE_CATEGORIES, ISSUE_SEVERITIES } from '@/components/interfaces/Issues/Issues.constants'
import { IssuesLayout } from '@/components/layouts/IssuesLayout/IssuesLayout'
import type { IssueCategory, IssueSeverity } from '@/data/issues/issue.types'
import { searchString, searchStringArray } from '@/lib/search-params'

const ISSUES_SEARCH_DEFAULTS = {
  severity: [] as IssueSeverity[],
  category: [] as IssueCategory[],
  q: '',
}

const issuesSearchSchema = z.object({
  severity: searchStringArray([], { acceptLegacyCsv: true }).transform((values) =>
    values.filter((value): value is IssueSeverity =>
      (ISSUE_SEVERITIES as readonly string[]).includes(value)
    )
  ),
  category: searchStringArray([], { acceptLegacyCsv: true }).transform((values) =>
    values.filter((value): value is IssueCategory =>
      (ISSUE_CATEGORIES as readonly string[]).includes(value)
    )
  ),
  q: searchString(''),
})

export const Route = createFileRoute('/project/$ref/issues')({
  validateSearch: issuesSearchSchema,
  search: {
    // `retainSearchParams` runs before `stripSearchParams` so explicit default clears
    // populate `meta.removed` and aren't re-copied back from the previous search.
    middlewares: [
      retainSearchParams(['severity', 'category', 'q']),
      stripSearchParams(ISSUES_SEARCH_DEFAULTS),
    ],
  },
  component: IssuesShell,
})

function IssuesShell() {
  return (
    <IssuesLayout>
      <Outlet />
    </IssuesLayout>
  )
}
