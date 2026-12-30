import { render, screen } from '@testing-library/react'
import { TooltipProvider } from 'ui'
import { test, vi, expect } from 'vitest'

import { CustomLabel } from '@/components/ui/Charts/ComposedChart.utils'
test.each([true, false])('hidden %s', (hidden) => {
  render(
    <TooltipProvider>
      <CustomLabel
        payload={[{ name: 'hit', color: 'red' }]}
        attributes={[{ attribute: 'hit', label: 'Hit' }]}
        onToggleAttribute={vi.fn()}
        hiddenAttributes={new Set(hidden ? ['hit'] : [])}
      />
    </TooltipProvider>
  )
  expect(screen.getByRole('button', { name: 'Hit' })).toHaveAttribute(
    'aria-pressed',
    String(!hidden)
  )
})
