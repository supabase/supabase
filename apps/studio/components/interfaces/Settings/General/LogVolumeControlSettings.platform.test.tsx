import { screen } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { LogVolumeControlSettings } from './LogVolumeControlSettings'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => vi.fn() }))

type ProjectLogSettingsResponse = components['schemas']['ProjectLogSettingsResponse_Output']

describe('LogVolumeControlSettings', () => {
  test('shows an error admonition when the log settings query fails', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/analytics/log-settings',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Boom from the backend' }, { status: 500 }),
    })

    customRender(<LogVolumeControlSettings />)

    expect(await screen.findByText('Failed to retrieve log volume control')).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
  })

  test('renders the saved option when the log settings query succeeds', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/analytics/log-settings',
      response: () => HttpResponse.json<ProjectLogSettingsResponse>({ debug_mode: 'errors_only' }),
    })

    customRender(<LogVolumeControlSettings />)

    expect(await screen.findByRole('radiogroup')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Errors Only/ })).toBeChecked()
    expect(screen.queryByText('Failed to retrieve log volume control')).not.toBeInTheDocument()
  })
})
