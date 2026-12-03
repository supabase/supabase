import { CheckIcon, DatabaseIcon, ZapIcon, type LucideIcon } from 'lucide-react'
import { cn } from 'ui'

import Panel from '@/components/ui/Panel'

export type NewProjectType = 'spark' | 'standard'

interface ProjectTypeOption {
  id: NewProjectType
  icon: LucideIcon
  title: string
  description: string
  details: string[]
}

const OPTIONS: ProjectTypeOption[] = [
  {
    id: 'spark',
    icon: ZapIcon,
    title: 'Spark',
    description: 'A lightweight Postgres database, ready in seconds.',
    details: [
      'Database, Data API, Auth and Storage',
      'No compute size, region or password to pick',
      'Upgrade to a full project any time',
    ],
  },
  {
    id: 'standard',
    icon: DatabaseIcon,
    title: 'Project',
    description: 'A dedicated Postgres instance with every Supabase product.',
    details: [
      'Edge Functions, Realtime, backups and branching',
      'Choose compute size and region',
      'Direct database connections',
    ],
  },
]

interface ProjectTypePickerProps {
  onSelect: (type: NewProjectType) => void
}

/** First step of project creation: the type decides how much of the form follows */
export function ProjectTypePicker({ onSelect }: ProjectTypePickerProps) {
  return (
    <Panel
      title={
        <div key="panel-title">
          <h3>Create a new project</h3>
          <p className="text-sm text-foreground-lighter">Choose a project type</p>
        </div>
      }
    >
      <Panel.Content>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              tabIndex={0}
              onClick={() => onSelect(option.id)}
              className={cn(
                'group flex flex-col gap-y-3 rounded-md border bg-surface-100 p-4 text-left transition-colors',
                'hover:border-strong hover:bg-surface-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
              )}
            >
              <div className="flex items-center gap-x-2">
                <option.icon size={16} className="text-foreground-light" aria-hidden />
                <span className="text-sm text-foreground">{option.title}</span>
              </div>
              <p className="text-sm text-foreground-light">{option.description}</p>
              <ul className="flex flex-col gap-y-1.5">
                {option.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-x-2 text-xs text-foreground-lighter"
                  >
                    <CheckIcon size={12} className="mt-0.5 shrink-0" aria-hidden />
                    {detail}
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>
      </Panel.Content>
    </Panel>
  )
}
