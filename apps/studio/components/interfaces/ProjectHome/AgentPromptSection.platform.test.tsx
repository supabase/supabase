import { fireEvent, screen, waitFor } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AgentPromptSection } from './AgentPromptSection'
import { FGA_PERMISSIONS } from '@/hooks/misc/useCheckPermissionsV2'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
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

type ApiKeyResponse = components['schemas']['ApiKeyResponse_Output']

const apiKeys: ApiKeyResponse[] = [
  {
    type: 'publishable' as const,
    name: 'default',
    api_key: 'sb_publishable_abc',
    id: 'pub-id',
    inserted_at: '2024-01-01',
  },
]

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
const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
const writeText = vi.fn((_text: string) => Promise.resolve())

const findCopyButton = () => screen.findByRole('button', { name: 'Copy prompt' })

beforeEach(() => {
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  vi.stubGlobal('ClipboardItem', undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  writeText.mockClear()
  if (clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', clipboardDescriptor)
  else Reflect.deleteProperty(navigator, 'clipboard')
})

describe('AgentPromptSection', () => {
  it('holds the copy until the publishable key loads, so the clipboard never keeps a prompt without it', async () => {
    let releaseApiKeys: () => void = () => {}
    const apiKeysRequested = new Promise<void>((resolve) => {
      releaseApiKeys = resolve
    })
    mockProjectGrantContext({ ref: 'default' })
    mockProjectSettings()
    mockProjectConnectionDeps()
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/api-keys',
      response: async () => {
        await apiKeysRequested
        return HttpResponse.json<ApiKeyResponse[]>(apiKeys)
      },
    })

    customRender(<AgentPromptSection />, { profileContext })

    expect(await findCopyButton()).toBeDisabled()

    releaseApiKeys()
    await waitFor(async () => expect(await findCopyButton()).toBeEnabled())
    fireEvent.click(await findCopyButton())

    await waitFor(() => expect(writeText).toHaveBeenCalledOnce())
    const prompt = writeText.mock.calls[0][0]
    expect(prompt).toContain('SUPABASE_URL: `https://default.supabase.co`')
    expect(prompt).toContain('SUPABASE_PUBLISHABLE_KEY: `sb_publishable_abc`')
  })

  it('lets someone who cannot view API keys copy a prompt that sends the agent elsewhere for the key', async () => {
    mockProjectGrantContext({ ref: 'default', permissions: withoutKeysRead() })
    mockProjectSettings()
    mockProjectConnectionDeps()

    customRender(<AgentPromptSection />, { profileContext })

    await waitFor(async () => expect(await findCopyButton()).toBeEnabled())
    fireEvent.click(await findCopyButton())

    await waitFor(() => expect(writeText).toHaveBeenCalledOnce())
    const prompt = writeText.mock.calls[0][0]
    expect(prompt).not.toContain('SUPABASE_PUBLISHABLE_KEY')
    expect(prompt).toContain('get my publishable key from the MCP server')
  })
})
