import { screen } from '@testing-library/react'
import { TimestampInfoProvider } from 'ui-patterns/TimestampInfo'
import { describe, expect, it } from 'vitest'

import { LogRefreshMarker } from './LogRefreshMarker'
import { customRender } from '@/tests/lib/custom-render'

describe('LogRefreshMarker', () => {
  it.each([
    ['level', 'date', 'log_type', 'event_message'],
    ['level', 'event_message'],
  ])('shows the refresh time in the selected timezone with columns %j', (...columnIds) => {
    customRender(
      <TimestampInfoProvider timezone="Asia/Tokyo">
        <table>
          <tbody>
            <LogRefreshMarker
              refreshedAt={Date.parse('2026-10-09T10:35:00Z')}
              columnIds={columnIds}
            />
          </tbody>
        </table>
      </TimestampInfoProvider>
    )

    expect(screen.getByText('09 Oct 26 19:35:00')).toBeVisible()
    expect(screen.getByText('Refresh', { exact: true })).toBeVisible()
    expect(screen.queryByRole('row', { selected: true })).not.toBeInTheDocument()
    expect(screen.getByRole('row')).not.toHaveAttribute('tabindex')
  })
})
