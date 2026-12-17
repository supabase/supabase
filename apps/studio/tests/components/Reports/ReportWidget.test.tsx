import { screen } from '@testing-library/react'
import { FeatureFlagContext } from 'common'
import { expect, test } from 'vitest'

import { render } from '../../helpers'
import ReportWidget from '@/components/interfaces/Reports/ReportWidget'

test('static elements', async () => {
  render(
    <ReportWidget
      isLoading={false}
      data={[]}
      title="Some chart"
      resolvedSql="select"
      renderer={() => 'something'}
    />
  )
  await screen.findByText(/something/)
  await screen.findByText(/Some chart/)
})

test('append', async () => {
  const appendable = () => 'some text'
  render(
    <ReportWidget
      title="hola"
      isLoading={false}
      data={[]}
      renderer={() => null}
      append={appendable}
    />
  )
  await screen.findByText(/some text/)
})

test.each([
  [true, false],
  [false, true],
  [true, true],
  [false, false],
])('report and logs dialects control the query link (%s, %s)', (otelReports, otelLegacyLogs) => {
  render(
    <FeatureFlagContext.Provider
      value={{
        configcat: { otelReports, otelLegacyLogs, sqlEditorLogsSource: false },
        posthog: {},
        hasLoaded: true,
      }}
    >
      <ReportWidget
        isLoading={false}
        data={[]}
        title="Requests"
        renderer={() => null}
        queryType="logs"
        params={{
          sql: 'select 1',
          iso_timestamp_start: '2026-01-01T00:00:00Z',
          iso_timestamp_end: '2026-01-02T00:00:00Z',
        }}
      />
    </FeatureFlagContext.Provider>
  )
  const link = screen.queryByRole('button', { name: 'Open in Logs Explorer' })
  expect(Boolean(link)).toBe(otelReports === otelLegacyLogs)
})
