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

const oidcProvider: CustomOAuthProvider = {
  id: 'provider-id',
  provider_type: 'oidc',
  identifier: 'custom:bank',
  name: 'Bank',
  client_id: 'client-id',
  issuer: 'https://idp.example.com',
  scopes: ['openid', 'email'],
  custom_claims_allowlist: ['ssn'],
  pkce_enabled: false,
  skip_nonce_check: true,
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

  const save = async () => {
    fireEvent.click(screen.getByRole('button', { name: /^(Create and enable|Update) provider$/ }))
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(requests).toHaveLength(1)
    return requests[0]
  }

  return { user, onClose, setField, save }
}

const fillRequiredFields = async (setField: (label: string, value: string) => Promise<void>) => {
  await setField('Provider Identifier', 'bank')
  await setField('Display Name', 'Bank')
  await setField('Issuer URL', 'https://idp.example.com')
  await setField('Client ID', 'client-id')
  await setField('Client Secret', 'client-secret')
}

describe('CreateOrUpdateCustomProviderSheet', () => {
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
      return HttpResponse.json<CustomOAuthProvider>(oidcProvider)
    }
    mswServer.use(
      http.post(PROVIDERS_URL, saveProvider),
      http.put(`${PROVIDERS_URL}/:identifier`, saveProvider)
    )
  })

  describe('creating a provider', () => {
    test('leaves out empty custom claims and sends empty scopes as an empty list', async () => {
      const { setField, save } = await renderSheet()
      await fillRequiredFields(setField)

      const { method, body } = await save()

      expect(method).toBe('POST')
      expect(body).not.toHaveProperty('custom_claims_allowlist')
      expect(body).toMatchObject({ scopes: [], pkce_enabled: true, skip_nonce_check: false })
    })

    test('keeps the custom claims when the configuration method changes', async () => {
      const { user, setField, save } = await renderSheet()
      await fillRequiredFields(setField)
      await setField('Custom claims', 'ssn, country')
      await user.click(screen.getByRole('radio', { name: /Manual configuration/ }))
      expect(screen.getByLabelText('Custom claims')).toHaveValue('ssn, country')

      const { body } = await save()

      expect(body).toMatchObject({
        provider_type: 'oauth2',
        custom_claims_allowlist: ['ssn', 'country'],
      })
    })

    test('asks for commas when a claim name contains a space', async () => {
      const { onClose, setField } = await renderSheet()
      await fillRequiredFields(setField)
      await setField('Custom claims', 'country, my claim')
      fireEvent.click(screen.getByRole('button', { name: 'Create and enable provider' }))

      expect(
        await screen.findByText('"my claim" contains a space. Separate claim names with commas.')
      ).toBeInTheDocument()
      expect(requests).toHaveLength(0)
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('editing a provider', () => {
    test('only sends what the form can change', async () => {
      const { setField, save } = await renderSheet(oidcProvider)
      expect(screen.getByLabelText('Custom claims')).toHaveValue('ssn')
      await setField('Display Name', 'New bank')

      const { method, body } = await save()

      expect(method).toBe('PUT')
      expect(body).toMatchObject({ name: 'New bank', scopes: ['openid', 'email'] })
      expect(body).not.toHaveProperty('custom_claims_allowlist')
      expect(body).not.toHaveProperty('pkce_enabled')
      expect(body).not.toHaveProperty('skip_nonce_check')
    })

    test('sends an empty list when the custom claims are cleared', async () => {
      const { setField, save } = await renderSheet(oidcProvider)
      await setField('Custom claims', '')

      const { body } = await save()

      expect(body).toMatchObject({ custom_claims_allowlist: [] })
    })

    test('accepts a saved claim name with a space next to a new one', async () => {
      const { setField, save } = await renderSheet({
        ...oidcProvider,
        custom_claims_allowlist: ['my claim'],
      })
      await setField('Custom claims', 'my claim, country')

      const { body } = await save()

      expect(body).toMatchObject({ custom_claims_allowlist: ['my claim', 'country'] })
    })

    test.each([
      { state: 'missing', custom_claims_allowlist: undefined },
      { state: 'null', custom_claims_allowlist: null },
    ])('shows an empty field when the custom claims are $state', async (response) => {
      await renderSheet({ ...oidcProvider, ...response } as CustomOAuthProvider)

      expect(screen.getByLabelText('Custom claims')).toHaveValue('')
    })
  })

  describe('closing the sheet', () => {
    test('asks before discarding changed custom claims', async () => {
      const { onClose, setField } = await renderSheet(oidcProvider)
      await setField('Custom claims', 'ssn, country')
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(await screen.findByRole('alertdialog')).toBeInTheDocument()
      expect(onClose).not.toHaveBeenCalled()
    })

    test('closes right away when the configuration method is changed and changed back', async () => {
      const { user, onClose } = await renderSheet(oidcProvider)
      await user.click(screen.getByRole('radio', { name: /Manual configuration/ }))
      await user.click(screen.getByRole('radio', { name: /Auto-discovery/ }))
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })
})
