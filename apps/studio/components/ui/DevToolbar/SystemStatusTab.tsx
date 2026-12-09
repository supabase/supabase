import { useQueryClient } from '@tanstack/react-query'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

import { platformKeys } from '@/data/platform/keys'
import {
  setStatusPageMock,
  STATUS_PAGE_MOCK_SCENARIOS,
  useStatusPageMock,
  type StatusPageMockScenario,
} from '@/lib/status-page/status-page-mock'

const REAL_DATA_VALUE = 'real'

export const SystemStatusTab = () => {
  const queryClient = useQueryClient()
  const scenario = useStatusPageMock()

  const handleScenarioChange = (value: StatusPageMockScenario | typeof REAL_DATA_VALUE) => {
    setStatusPageMock(value === REAL_DATA_VALUE ? null : value)
    queryClient.resetQueries({ queryKey: platformKeys.statusPage() })
  }

  return (
    <div className="p-6 flex flex-col gap-y-4">
      <p className="text-sm text-foreground-light">
        Mock the status page to preview the header status badge and the status banner. A mock also
        shows the badge without the <code>enableSystemStatusBadge</code> flag. Incidents and
        maintenance only apply to accounts with at least one project.
      </p>

      <div className="flex items-center justify-between">
        <span className="text-sm text-foreground-light">Scenario</span>
        <Select
          value={scenario ?? REAL_DATA_VALUE}
          onValueChange={(value) =>
            handleScenarioChange(value as StatusPageMockScenario | typeof REAL_DATA_VALUE)
          }
        >
          <SelectTrigger className="w-64 text-xs">
            <SelectValue placeholder="Select a scenario" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={REAL_DATA_VALUE} className="text-xs">
              Real data
            </SelectItem>
            {STATUS_PAGE_MOCK_SCENARIOS.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-xs">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
