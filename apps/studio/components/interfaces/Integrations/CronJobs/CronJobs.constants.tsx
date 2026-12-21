import { EdgeFunctions, RESTApi, SqlEditor } from 'icons'
import { ScrollTextIcon } from 'lucide-react'

/**
 * One schedule field, following pg_cron's parser: a comma-separated list where each item is `*`, a
 * value or a range. Only `*` and ranges can have a step, so pg_cron accepts `0-30/10` but not `5/10`.
 */
const cronField = (value: string) => {
  const item = `(?:(?:\\*|${value}-${value})(?:/0*[1-9]\\d*)?|${value})`
  return `${item}(?:,${item})*`
}

const minute = cronField('[0-5]?\\d')
const hour = cronField('(?:[01]?\\d|2[0-3])')
// `$` is pg_cron's last day of the month, and can't be combined with other days
const dayOfMonth = `(?:\\$|${cronField('(?:0?[1-9]|[12]\\d|3[01])')})`
const month = cronField('(?:0?[1-9]|1[0-2]|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)')
// Both 0 and 7 are Sunday
const dayOfWeek = cronField('(?:0?[0-7]|sun|mon|tue|wed|thu|fri|sat)')

export const cronPattern = new RegExp(
  `^${[minute, hour, dayOfMonth, month, dayOfWeek].join('\\s+')}$`,
  'i'
)

// detect seconds like "10 seconds" or normal cron syntax like "*/5 * * * *"
export const secondsPattern = /^\d+\s+seconds*$/

export const CRONJOB_DEFINITIONS = [
  {
    value: 'sql_snippet',
    icon: <SqlEditor strokeWidth={1} />,
    label: 'SQL Snippet',
    description: 'Write a SQL snippet to run.',
  },
  {
    value: 'sql_function',
    icon: <ScrollTextIcon strokeWidth={1} />,
    label: 'Database function',
    description: 'Choose a database function to run.',
  },

  {
    value: 'http_request',
    icon: <RESTApi strokeWidth={1} />,
    label: 'HTTP Request',
    description: 'Send an HTTP request to any URL.',
  },
  {
    value: 'edge_function',
    icon: <EdgeFunctions strokeWidth={1} />,
    label: 'Supabase Edge Function',
    description: 'Choose a Supabase edge function to run.',
  },
]

export type HTTPHeader = { name: string; value: string }

export type CronTableColumn = {
  id: string
  name: string
  width?: number
  minWidth?: number
  maxWidth?: number
  resizable?: boolean
}

export const CRON_TABLE_COLUMNS: CronTableColumn[] = [
  { id: 'jobname', name: 'Name', minWidth: 160, width: 200, resizable: true },
  { id: 'schedule', name: 'Schedule', width: 100, resizable: true },
  { id: 'latest_run', name: 'Last run', width: 265, resizable: true },
  { id: 'next_run', name: 'Next run', minWidth: 180, resizable: true },
  { id: 'command', name: 'Command', minWidth: 320, resizable: true },
  { id: 'active', name: 'Active', width: 70, minWidth: 70, maxWidth: 70, resizable: false },
  { id: 'actions', name: '', minWidth: 75, width: 75, resizable: false },
]
