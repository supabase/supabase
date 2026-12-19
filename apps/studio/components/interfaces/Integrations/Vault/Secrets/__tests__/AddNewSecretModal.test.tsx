import { screen } from '@testing-library/react'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { describe, expect, it } from 'vitest'

import { AddNewSecretModal } from '../AddNewSecretModal'
import { Route as IntegrationChildRoute } from '@/routes/project/$ref/integrations/$id/$pageId/$childId/index'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

describe('AddNewSecretModal', () => {
  it('opens when ?new=true is normalized on the $childId integration route', async () => {
    mockProjectGrantContext({ ref: 'default' })

    customRender(<AddNewSecretModal />, {
      routeId: '/project/$ref/integrations/$id/$pageId/$childId/',
      initialUrl: '/project/default/integrations/vault/secrets/extra?new=true',
      searchValidator: IntegrationChildRoute.options.validateSearch,
    })

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })
})
