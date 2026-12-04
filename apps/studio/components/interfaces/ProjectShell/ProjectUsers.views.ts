import dayjs from 'dayjs'

import type { TableView } from '@/components/interfaces/Explorer/entityQuery.utils'

/**
 * Named sets of filters over `auth.users`, listed in the Users sidebar the way Logs lists its
 * views. Opening one puts its filters in the table's filter bar, where they can be changed.
 */
export type UserView = {
  id: string
  name: string
  /** Built when the view opens, so date windows are relative to now */
  getTableView: (now: dayjs.Dayjs) => TableView
}

const RECENT_DAYS = 7
const STALE_DAYS = 30

const sortBy = (column: string, ascending = false) => [{ table: 'users', column, ascending }]

export const USER_VIEWS: readonly UserView[] = [
  {
    id: 'all',
    name: 'All users',
    getTableView: () => ({ filters: [], sorts: sortBy('created_at') }),
  },
  {
    id: 'new',
    name: 'New',
    getTableView: (now) => ({
      filters: [
        {
          column: 'created_at',
          operator: '>=',
          value: now.subtract(RECENT_DAYS, 'day').toISOString(),
        },
      ],
      sorts: sortBy('created_at'),
    }),
  },
  {
    id: 'active',
    name: 'Active',
    getTableView: (now) => ({
      filters: [
        {
          column: 'last_sign_in_at',
          operator: '>=',
          value: now.subtract(RECENT_DAYS, 'day').toISOString(),
        },
      ],
      sorts: sortBy('last_sign_in_at'),
    }),
  },
  {
    id: 'stale',
    name: 'Stale',
    getTableView: (now) => ({
      filters: [
        {
          column: 'last_sign_in_at',
          operator: '<',
          value: now.subtract(STALE_DAYS, 'day').toISOString(),
        },
      ],
      sorts: sortBy('last_sign_in_at', true),
    }),
  },
  {
    id: 'unconfirmed',
    name: 'Unconfirmed',
    getTableView: () => ({
      filters: [
        { column: 'email', operator: 'is', value: 'not null' },
        { column: 'email_confirmed_at', operator: 'is', value: 'null' },
      ],
      sorts: sortBy('created_at'),
    }),
  },
  {
    id: 'anonymous',
    name: 'Anonymous',
    getTableView: () => ({
      filters: [{ column: 'is_anonymous', operator: 'is', value: 'true' }],
      sorts: sortBy('created_at'),
    }),
  },
  {
    id: 'banned',
    name: 'Banned',
    getTableView: () => ({
      filters: [{ column: 'banned_until', operator: 'is', value: 'not null' }],
      sorts: sortBy('created_at'),
    }),
  },
]

/** The view in the URL, or All users when there's none or it's unknown */
export const getUserView = (id: string | null | undefined): UserView =>
  USER_VIEWS.find((view) => view.id === id) ?? USER_VIEWS[0]
