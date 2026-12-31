import { z } from 'zod'

import { searchEnum, searchString, searchStringArray } from '@/lib/search-params'

export const PROJECT_LIST_SORT_VALUES = [
  'name_asc',
  'name_desc',
  'created_desc',
  'created_asc',
] as const

export type ProjectListSort = (typeof PROJECT_LIST_SORT_VALUES)[number]

export const PROJECT_LIST_STATUS_VALUES = ['ACTIVE_HEALTHY', 'INACTIVE'] as const

export type ProjectListStatus = (typeof PROJECT_LIST_STATUS_VALUES)[number]

const PROJECT_LIST_SORT_SET: ReadonlySet<string> = new Set(PROJECT_LIST_SORT_VALUES)
const PROJECT_LIST_STATUS_SET: ReadonlySet<string> = new Set(PROJECT_LIST_STATUS_VALUES)
const EMPTY_PROJECT_LIST_STATUSES: ProjectListStatus[] = []

export function isProjectListSort(value: unknown): value is ProjectListSort {
  return typeof value === 'string' && PROJECT_LIST_SORT_SET.has(value)
}

export function isProjectListStatus(value: unknown): value is ProjectListStatus {
  return typeof value === 'string' && PROJECT_LIST_STATUS_SET.has(value)
}

export function normalizeProjectListStatuses(value: unknown): ProjectListStatus[] {
  if (value === undefined || value === null) return EMPTY_PROJECT_LIST_STATUSES
  if (Array.isArray(value)) {
    const filtered = value.filter(isProjectListStatus)
    return filtered.length > 0 ? filtered : EMPTY_PROJECT_LIST_STATUSES
  }
  if (typeof value === 'string') {
    if (value === '') return EMPTY_PROJECT_LIST_STATUSES
    const filtered = value.split(',').filter(isProjectListStatus)
    return filtered.length > 0 ? filtered : EMPTY_PROJECT_LIST_STATUSES
  }
  return EMPTY_PROJECT_LIST_STATUSES
}

export const PROJECT_LIST_SEARCH_DEFAULTS = {
  search: '',
  status: [] as ProjectListStatus[],
  sort: 'name_asc' as ProjectListSort,
}

export const projectListSearchSchema = z.object({
  search: searchString(PROJECT_LIST_SEARCH_DEFAULTS.search),
  status: searchStringArray(PROJECT_LIST_SEARCH_DEFAULTS.status, {
    acceptLegacyCsv: true,
  }).transform((values) => values.filter(isProjectListStatus)),
  sort: searchEnum(PROJECT_LIST_SORT_VALUES, PROJECT_LIST_SEARCH_DEFAULTS.sort),
})

export const toTableHeadSortValue = (sort: ProjectListSort) => sort.replace('_', ':')

export const getNextProjectListSortForColumn = (currentSort: ProjectListSort): ProjectListSort => {
  if (currentSort.includes('asc')) return currentSort.replace('asc', 'desc') as ProjectListSort
  if (currentSort.includes('desc')) return currentSort.replace('desc', 'asc') as ProjectListSort
  return 'name_asc'
}

export const getProjectListAriaSort = (
  currentSort: ProjectListSort,
  column: 'name' | 'created'
): 'ascending' | 'descending' | undefined => {
  if (!currentSort.startsWith(`${column}_`)) return undefined
  return currentSort.endsWith('_asc') ? 'ascending' : 'descending'
}
