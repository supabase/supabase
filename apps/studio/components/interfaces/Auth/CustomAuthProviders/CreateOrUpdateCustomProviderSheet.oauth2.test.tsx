import type { CustomOAuthProvider } from '@supabase/auth-js'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse, type HttpResponseResolver } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { CreateOrUpdateCustomProviderSheet } from './CreateOrUpdateCustomProviderSheet'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectSettings } from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

const PROVIDERS_URL = 'https://default.supabase.co/auth/v1/admin/custom-providers'

const ENDPOINT_ERRORS = [
  'Please provide an authorization URL or an issuer URL',
  'Please provide a token URL or an issuer URL',
  'Please provide a userinfo URL or an issuer URL',
]

const JWKS_ERROR = 'A saved JWKS URI can be replaced but not removed'

// Auth doesn't return an issuer for OAuth2 providers
const oauth2Provider: CustomOAuthProvider = {
  id: 'provider-id',
  provider_type: 'oauth2',
  identifier: 'custom:bank',
  name: 'Bank',
  client_id: 'client-id',
  authorization_url: 'https://bank.example.com/authorize',
  token_url: 'https://bank.example.com/token',
  userinfo_url: 'https://bank.example.com/me',
  scopes: ['profile'],
  enabled: true,
  email_optional: false,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
}

const requests: { method: string; body: unknown }[] = []

const renderSheet = async (providerToEdit?: CustomOAuthProvider) => {
  const user = userEvent.setup()
  const onClose = vi.fn()
  customRender(
    <CreateOrUpdateCustomProviderSheet visible providerToEdit={providerToEdit} onClose={onClose} />
  )
  // The project's API URL has to be loaded before the form can be saved
  await screen.findByDisplayValue('https://default.supabase.co/auth/v1/callback')

  const setField = async (label: string, value: string) => {
    const input = screen.getByLabelText(label)
    await user.clear(input)
    if (value) {
      await user.click(input)
      await user.paste(value)
    }
  }

  const submit = () =>
    fireEvent.click(screen.getByRole('button', { name: /^(Create and enable|Update) provider$/ }))

  const save = async () => {
    submit()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(requests).toHaveLength(1)
    return requests[0]
  }

  return { user, setField, submit, save }
}

const renderCreateSheet = async (method: 'Manual configuration' | 'Auto-discovery') => {
  const sheet = await renderSheet()
  await sheet.user.click(screen.getByRole('radio', { name: new RegExp(method) }))
  await sheet.setField('Provider Identifier', 'bank')
  await sheet.setField('Display Name', 'Bank')
  await sheet.setField('Client ID', 'client-id')
  await sheet.setField('Client Secret', 'client-secret')
  return sheet
}

describe('CreateOrUpdateCustomProviderSheet issuer URL', () => {
  beforeEach(() => {
    requests.length = 0
    mockProjectGrantContext({ ref: 'default' })
    mockProjectSettings()
    addAPIMock({
      method: 'post',
      path: '/platform/projects/:ref/api-keys/temporary',
      response: { api_key: 'sb_temp_key' },
    })
    const saveProvider: HttpResponseResolver = async ({ request }) => {
      requests.push({ method: request.method, body: await request.json() })
      return HttpResponse.json<CustomOAuthProvider>(oauth2Provider)
    }
    mswServer.use(
      http.post(PROVIDERS_URL, saveProvider),
      http.put(`${PROVIDERS_URL}/:identifier`, saveProvider)
    )
  })

  describe('editing a provider with manual configuration', () => {
    test('saves without an issuer and keeps the saved endpoints', async () => {
      const { setField, save } = await renderSheet(oauth2Provider)
      await setField('Display Name', 'New bank')

      const { method, body } = await save()

      expect(method).toBe('PUT')
      expect(body).toMatchObject({
        name: 'New bank',
        authorization_url: 'https://bank.example.com/authorize',
        token_url: 'https://bank.example.com/token',
        userinfo_url: 'https://bank.example.com/me',
      })
      expect(body).not.toHaveProperty('jwks_uri')
      expect(body).not.toHaveProperty('pkce_enabled')
    })

    test('does not save when a saved JWKS URI was cleared', async () => {
      const { setField, submit, save } = await renderSheet({
        ...oauth2Provider,
        jwks_uri: 'https://bank.example.com/keys',
      })
      await setField('JWKS URI', '')
      await setField('Display Name', 'New bank')
      submit()

      expect(await screen.findByText(JWKS_ERROR)).toBeInTheDocument()
      expect(screen.getByLabelText('JWKS URI')).toHaveFocus()
      expect(requests).toHaveLength(0)

      await setField('Issuer URL', 'https://bank.example.com')
      await waitFor(() => expect(screen.queryByText(JWKS_ERROR)).not.toBeInTheDocument())

      const { body } = await save()

      expect(body).toMatchObject({ jwks_uri: 'https://bank.example.com/.well-known/jwks.json' })
    })

    test('replaces a saved JWKS URI', async () => {
      const { setField, save } = await renderSheet({
        ...oauth2Provider,
        jwks_uri: 'https://bank.example.com/keys',
      })
      await setField('JWKS URI', 'https://bank.example.com/new-keys')

      const { body } = await save()

      expect(body).toMatchObject({ jwks_uri: 'https://bank.example.com/new-keys' })
    })

    test('asks for an endpoint that was cleared', async () => {
      const { setField, submit } = await renderSheet(oauth2Provider)
      await setField('Token URL', '')
      submit()

      expect(await screen.findByText(ENDPOINT_ERRORS[1])).toBeInTheDocument()
      expect(screen.queryByText(ENDPOINT_ERRORS[0])).not.toBeInTheDocument()
      expect(screen.queryByText(ENDPOINT_ERRORS[2])).not.toBeInTheDocument()
      expect(requests).toHaveLength(0)
    })
  })

  describe('creating a provider with manual configuration', () => {
    test('saves the endpoints without an issuer', async () => {
      const { setField, save } = await renderCreateSheet('Manual configuration')
      await setField('Authorization URL', 'https://bank.example.com/authorize')
      await setField('Token URL', 'https://bank.example.com/token')
      await setField('Userinfo URL', 'https://bank.example.com/me')
      await setField('JWKS URI', 'https://bank.example.com/keys')

      const { method, body } = await save()

      expect(method).toBe('POST')
      expect(body).toMatchObject({
        provider_type: 'oauth2',
        authorization_url: 'https://bank.example.com/authorize',
        token_url: 'https://bank.example.com/token',
        userinfo_url: 'https://bank.example.com/me',
        jwks_uri: 'https://bank.example.com/keys',
      })
    })

    test('fills in the empty endpoints from the issuer', async () => {
      const { setField, save } = await renderCreateSheet('Manual configuration')
      await setField('Issuer URL', 'https://bank.example.com/')
      await setField('Token URL', 'https://api.example.com/token')

      const { body } = await save()

      expect(body).toMatchObject({
        authorization_url: 'https://bank.example.com/oauth/authorize',
        token_url: 'https://api.example.com/token',
        userinfo_url: 'https://bank.example.com/oauth/userinfo',
        jwks_uri: 'https://bank.example.com/.well-known/jwks.json',
      })
    })

    test('asks for the endpoints until there is an issuer', async () => {
      const { setField, submit } = await renderCreateSheet('Manual configuration')
      submit()

      for (const error of ENDPOINT_ERRORS) {
        expect(await screen.findByText(error)).toBeInTheDocument()
      }
      expect(requests).toHaveLength(0)

      await setField('Issuer URL', 'https://bank.example.com')

      await waitFor(() => {
        for (const error of ENDPOINT_ERRORS) {
          expect(screen.queryByText(error)).not.toBeInTheDocument()
        }
      })
    })

    test('rejects an issuer that is not a URL', async () => {
      const { setField, submit } = await renderCreateSheet('Manual configuration')
      await setField('Issuer URL', 'bank')
      submit()

      expect(await screen.findByText('Please provide a valid URL')).toBeInTheDocument()
      expect(requests).toHaveLength(0)
    })
  })

  test('auto-discovery needs an issuer, manual configuration does not', async () => {
    const { user, submit } = await renderCreateSheet('Auto-discovery')
    submit()

    expect(await screen.findByText('Please provide a valid URL')).toBeInTheDocument()
    expect(requests).toHaveLength(0)

    await user.click(screen.getByRole('radio', { name: /Manual configuration/ }))

    await waitFor(() =>
      expect(screen.queryByText('Please provide a valid URL')).not.toBeInTheDocument()
    )
  })
})
