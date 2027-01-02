import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { z } from 'zod'

import {
  DEFAULT_USERS_FILTER,
  DEFAULT_USERS_SORT_BY,
  DEFAULT_USERS_TYPE,
  SPECIFIC_FILTER_COLUMNS,
  USER_TYPE_FILTERS,
  USERS_SORT_BY_VALUES,
} from '@/components/interfaces/Auth/Users/Users.constants'
import { UsersV2 } from '@/components/interfaces/Auth/Users/UsersV2'
import { legacyLogsSearchShape } from '@/hooks/analytics/useLogsUrlState'
import { searchBoolean, searchEnum, searchString, searchStringArray } from '@/lib/search-params'

const AUTH_USERS_SEARCH_DEFAULTS = {
  filter: DEFAULT_USERS_FILTER,
  userType: DEFAULT_USERS_TYPE,
  keywords: '',
  sortBy: DEFAULT_USERS_SORT_BY,
  columns: [] as string[],
  providers: [] as string[],
  invite: false,
  new: false,
}

const authUsersSearchSchema = z.object({
  filter: searchEnum(SPECIFIC_FILTER_COLUMNS, DEFAULT_USERS_FILTER),
  userType: searchEnum(USER_TYPE_FILTERS, DEFAULT_USERS_TYPE),
  keywords: searchString(''),
  sortBy: searchEnum(USERS_SORT_BY_VALUES, DEFAULT_USERS_SORT_BY),
  columns: searchStringArray([], { acceptLegacyCsv: true }),
  providers: searchStringArray([], { acceptLegacyCsv: true }),
  show: searchString(),
  invite: searchBoolean(false),
  new: searchBoolean(false),
  // Used by UserLogs via useLogsUrlState() when viewing legacy auth logs in UserPanel
  f: legacyLogsSearchShape.f,
})

export const Route = createFileRoute('/project/$ref/auth/users')({
  validateSearch: authUsersSearchSchema,
  search: { middlewares: [stripSearchParams(AUTH_USERS_SEARCH_DEFAULTS)] },
  component: UsersV2,
  staticData: {
    authLayoutTitle: 'Users',
  },
})
