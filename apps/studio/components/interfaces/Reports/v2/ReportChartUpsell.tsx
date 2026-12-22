import { Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { Button, Card, cn } from 'ui'

import { LazyComposedChartHandler } from '@/components/ui/Charts/ComposedChartHandler'

interface ReportsChartUpsellProps {
  report: {
    label: string
    requiredPlan?: string
  }
  orgSlug: string
}

export const ReportChartUpsell = ({ report, orgSlug }: ReportsChartUpsellProps) => {
  const startDate = '2025-01-01'
  const endDate = '2025-01-02'

  const [isHoveringUpgrade, setIsHoveringUpgrade] = useState(false)

  const getExpDemoChartData = () =>
    new Array(20).fill(0).map((_, index) => ({
      period_start: new Date(startDate).getTime() + index * 1000,
      demo: Math.floor(Math.pow(1.25, index) * 10),
      max_demo: 1000,
    }))

  const getDemoChartData = () =>
    new Array(20).fill(0).map((_, index) => ({
      period_start: new Date(startDate).getTime() + index * 1000,
      demo: Math.floor(Math.random() * 10) + 1,
      max_demo: 1000,
    }))

  const demoChartData = useRef(getDemoChartData())
  const exponentialChartData = useRef(getExpDemoChartData())

  const demoData = isHoveringUpgrade ? exponentialChartData.current : demoChartData.current

  return (
    <Card className={cn('h-[280px] relative')}>
      <div className="z-10 flex flex-col items-center justify-center space-y-2 h-full absolute top-0 left-0 w-full bg-surface-100/70 backdrop-blur-md">
        <h2 className="font-sans text-sm">{report.label}</h2>
        <p className="text-sm text-foreground-light">
          {report.requiredPlan
            ? `Available on the ${report.requiredPlan} Plan and above`
            : `Your plan does not include access to ${report.label}`}
        </p>
        <Button
          asChild
          variant="primary"
          onMouseEnter={() => setIsHoveringUpgrade(true)}
          onMouseLeave={() => setIsHoveringUpgrade(false)}
          className="mt-4"
        >
          <Link
            to="/org/$slug/billing"
            params={{ slug: orgSlug || '_' }}
            search={{ panel: 'subscriptionPlan', source: 'reports' }}
          >
            {report.requiredPlan ? `Upgrade to ${report.requiredPlan}` : 'Upgrade'}
          </Link>
        </Button>
      </div>
      <div className="absolute top-0 left-0 w-full h-full z-0">
        <LazyComposedChartHandler
          attributes={[
            {
              attribute: 'demo',
              enabled: true,
              label: 'Demo',
              provider: 'logs',
            },
          ]}
          label="Sample Report"
          startDate={startDate}
          endDate={endDate}
          data={demoData as any}
          isLoading={false}
          highlightedValue={0}
          updateDateRange={() => {}}
        />
      </div>
    </Card>
  )
}
