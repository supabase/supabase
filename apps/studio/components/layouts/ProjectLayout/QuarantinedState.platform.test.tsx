import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { QuarantinedState } from './QuarantinedState'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'

describe('QuarantinedState', () => {
  it('offers API key rotation and the password reset', async () => {
    mockPermissions(NO_PERMISSIONS)
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      // @ts-expect-error partial project response
      response: { id: 1, ref: 'default', name: 'Project 1', status: 'ACTIVE_HEALTHY' },
    })
    customRender(<QuarantinedState projectRef="default" projectName="Project 1" />, {
      initialUrl: '/project/default',
    })

    expect(screen.getByRole('link', { name: 'Rotate API keys' })).toHaveAttribute(
      'href',
      '/project/default/settings/api-keys'
    )
    expect(screen.getByRole('button', { name: 'Reset password' })).toBeInTheDocument()
  })
})
