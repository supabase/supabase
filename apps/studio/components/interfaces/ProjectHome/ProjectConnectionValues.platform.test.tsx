import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { ProjectConnectionValues } from './ProjectConnectionValues'
import { FGA_PERMISSIONS } from '@/hooks/misc/useCheckPermissionsV2'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockPermissionsError } from '@/tests/lib/msw-permissions'
import { ALL_FGA_PERMISSIONS, type PermissionsV2Response } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import {
  mockProjectConnectionDeps,
  mockProjectSettings,
} from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

vi.mock('common', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('common')
  return { ...actual, useIsLoggedIn: () => true, useParams: () => ({ ref: 'default' }) }
})

const withoutKeysRead = (): PermissionsV2Response => ({
  organizations: [
    {
      slug: 'acme',
      role: 'developer',
      permissions: ALL_FGA_PERMISSIONS.filter(
        (permission) => permission !== FGA_PERMISSIONS.PROJECT.API_GATEWAY_KEYS_READ
      ),
      projects: [],
    },
  ],
})

const profileContext = createMockProfileContext()

type ApiKeyResponse = components['schemas']['ApiKeyResponse_Output']

const apiKeys: ApiKeyResponse[] = [
  { type: 'legacy' as const, name: 'anon', api_key: 'anon-jwt', id: 'anon-id' },
  {
    type: 'publishable' as const,
    name: 'default',
    api_key: 'sb_publishable_abc',
    id: 'pub-id',
    inserted_at: '2024-01-01',
  },
]

const mockApiKeys = () => {
  const handler = vi.fn()
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/api-keys',
    response: () => {
      handler()
      return HttpResponse.json<ApiKeyResponse[]>(apiKeys)
    },
  })
  return handler
}

const hoverPublishableKey = async () => {
  const user = userEvent.setup()
  customRender(<ProjectConnectionValues projectRef="default" />, { profileContext })
  await user.hover(await screen.findByRole('button', { name: /Publishable key/ }))
}

describe('ProjectConnectionValues', () => {
  it('shows the publishable key on hover so people can check it before copying', async () => {
    mockProjectGrantContext({ ref: 'default' })
    mockApiKeys()
    mockProjectSettings()
    mockProjectConnectionDeps()

    await hoverPublishableKey()

    expect((await screen.findAllByText('sb_publishable_abc'))[0]).toBeInTheDocument()
  })

  it('explains the missing permission and skips the request when denied', async () => {
    mockProjectGrantContext({ ref: 'default', permissions: withoutKeysRead() })
    const requests = mockApiKeys()
    mockProjectSettings()
    mockProjectConnectionDeps()

    await hoverPublishableKey()

    expect(
      (await screen.findAllByText(/don't have permission to view API keys/))[0]
    ).toBeInTheDocument()
    expect(requests).not.toHaveBeenCalled()
  })

  it('shows an error when permissions fail to load', async () => {
    mockProjectGrantContext({ ref: 'default' })
    mockPermissionsError()
    mockProjectSettings()
    mockProjectConnectionDeps()

    await hoverPublishableKey()

    expect(
      (await screen.findAllByText(/Failed to check API key permissions/))[0]
    ).toBeInTheDocument()
  })
})
