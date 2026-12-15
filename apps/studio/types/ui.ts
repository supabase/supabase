import { ProjectLogStatsVariables } from '@/data/analytics/project-log-stats-query'

export interface ChartIntervals {
  key: Exclude<ProjectLogStatsVariables['interval'], undefined>
  label: string
  startValue: number
  startUnit: 'minute' | 'hour' | 'day'
  format?: 'MMM D, h:mm:ssa' | 'MMM D, h:mma' | 'MMM D, ha' | 'MMM D'
}

export interface VaultSecret {
  id: string
  key_id: string | null
  name: string
  description: string
  secret: string
  decryptedSecret?: string
  created_at: string
  updated_at: string
}
