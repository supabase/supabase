import type { CustomOAuthProvider } from '@supabase/auth-js'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse, type HttpResponseResolver } from 'msw'
import { Toaster } from 'sonner'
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

// What Auth returns for the provider being edited, which can be newer than what the sheet shows
let savedProvider: CustomOAuthProvider | undefined
const requests: { method: string; body: unknown }[] = []

const renderSheet = async (providerToEdit?: CustomOAuthProvider) => {
  const user = userEvent.setup()
  const onClose = vi.fn()
  savedProvider = providerToEdit
  const getSheet = (provider = providerToEdit, visible = true) => (
    <CreateOrUpdateCustomProviderSheet
      visible={visible}
      providerToEdit={provider}
      onClose={onClose}
    />
  )
  const { rerender } = customRender(getSheet())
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

  const showSheet = (provider: CustomOAuthProvider, visible?: boolean) =>
    rerender(getSheet(provider, visible))

  return { user, onClose, setField, submit, save, showSheet }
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
      http.get(`${PROVIDERS_URL}/:identifier`, () =>
        HttpResponse.json<CustomOAuthProvider>(savedProvider)
      ),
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
      const { onClose, setField, submit } = await renderSheet()
      await fillRequiredFields(setField)
      await setField('Custom claims', 'country, my claim')
      submit()

      expect(await screen.findByText(/^"my claim" contains a space\./)).toBeInTheDocument()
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

    test('keeps custom claims that were added elsewhere when the field stays empty', async () => {
      const { setField, save } = await renderSheet({ ...oidcProvider, custom_claims_allowlist: [] })
      savedProvider = oidcProvider
      await setField('Display Name', 'Bank 2')

      const { body } = await save()

      expect(body).not.toHaveProperty('custom_claims_allowlist')
    })

    test('sends an empty list when the custom claims are cleared', async () => {
      const { setField, save } = await renderSheet(oidcProvider)
      // Claims that were added elsewhere are cleared too
      savedProvider = { ...oidcProvider, custom_claims_allowlist: ['ssn', 'groups'] }
      await setField('Custom claims', '')

      const { body } = await save()

      expect(body).toMatchObject({ custom_claims_allowlist: [] })
    })

    test('keeps saved claim names that do not fit in a comma-separated list', async () => {
      const { setField, save } = await renderSheet({
        ...oidcProvider,
        custom_claims_allowlist: [' my claim ', 'a,b'],
      })
      expect(screen.getByLabelText('Custom claims')).toHaveValue('" my claim ", "a,b"')
      await setField('Custom claims', '" my claim ", "a,b", country')

      const { body } = await save()

      expect(body).toMatchObject({ custom_claims_allowlist: [' my claim ', 'a,b', 'country'] })
    })

    test('saves other changes to a provider with such claim names', async () => {
      const { setField, save } = await renderSheet({
        ...oidcProvider,
        custom_claims_allowlist: [' my claim ', 'a,b'],
      })
      await setField('Display Name', 'New bank')

      const { body } = await save()

      expect(body).toMatchObject({ name: 'New bank' })
      expect(body).not.toHaveProperty('custom_claims_allowlist')
    })

    test('does not bring back a claim that was removed elsewhere', async () => {
      const { setField, save } = await renderSheet({
        ...oidcProvider,
        custom_claims_allowlist: ['ssn', 'groups', 'org_id'],
      })
      savedProvider = { ...oidcProvider, custom_claims_allowlist: ['groups', 'org_id', 'team'] }
      await setField('Custom claims', 'ssn, groups, country')

      const { body } = await save()

      expect(body).toMatchObject({ custom_claims_allowlist: ['groups', 'team', 'country'] })
    })

    test('does not save when the current claims cannot be loaded', async () => {
      mswServer.use(
        http.get(`${PROVIDERS_URL}/:identifier`, () =>
          HttpResponse.json({ msg: 'Provider not found' }, { status: 404 })
        )
      )
      customRender(<Toaster />)
      const { onClose, setField, submit } = await renderSheet(oidcProvider)
      await setField('Custom claims', 'ssn, country')
      submit()

      expect(
        await screen.findByText('Failed to update custom OAuth provider: Provider not found')
      ).toBeInTheDocument()
      expect(requests).toHaveLength(0)
      expect(onClose).not.toHaveBeenCalled()
      expect(screen.getByLabelText('Custom claims')).toHaveValue('ssn, country')
    })

    test('blocks changes while the provider is being saved', async () => {
      let finishSaving = () => {}
      const saving = new Promise<void>((resolve) => (finishSaving = resolve))
      mswServer.use(
        http.put(`${PROVIDERS_URL}/:identifier`, async () => {
          await saving
          return HttpResponse.json<CustomOAuthProvider>(oidcProvider)
        })
      )
      const { onClose, setField, submit } = await renderSheet(oidcProvider)
      const form = screen.getByLabelText('Custom claims').closest('form')
      await setField('Custom claims', 'ssn, country')
      expect(form).not.toHaveAttribute('inert')
      submit()

      await waitFor(() => expect(form).toHaveAttribute('inert'))
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Close' })).toBeDisabled()
      fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
      expect(onClose).not.toHaveBeenCalled()

      finishSaving()
      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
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

  describe('when the provider is refreshed', () => {
    const refreshedProvider = {
      ...oidcProvider,
      name: 'Bank 2',
      custom_claims_allowlist: ['groups'],
    }

    test('keeps unsaved changes and updates the other fields', async () => {
      const { setField, save, showSheet } = await renderSheet(oidcProvider)
      await setField('Custom claims', 'ssn, country')
      savedProvider = refreshedProvider
      showSheet(refreshedProvider)

      expect(screen.getByLabelText('Custom claims')).toHaveValue('ssn, country')
      expect(screen.getByLabelText('Display Name')).toHaveValue('Bank 2')

      const { body } = await save()

      expect(body).toMatchObject({
        name: 'Bank 2',
        custom_claims_allowlist: ['groups', 'country'],
      })
    })

    test('uses the refreshed custom claims when another field was changed', async () => {
      const { setField, save, showSheet } = await renderSheet(oidcProvider)
      await setField('Client ID', 'new-client-id')
      savedProvider = refreshedProvider
      showSheet(refreshedProvider)
      expect(screen.getByLabelText('Custom claims')).toHaveValue('groups')
      await setField('Custom claims', 'groups, country')

      const { body } = await save()

      expect(body).toMatchObject({
        client_id: 'new-client-id',
        custom_claims_allowlist: ['groups', 'country'],
      })
    })

    test('still asks before discarding unsaved changes', async () => {
      const { setField, showSheet } = await renderSheet(oidcProvider)
      await setField('Custom claims', 'ssn, country')
      showSheet(refreshedProvider)
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(await screen.findByRole('alertdialog')).toBeInTheDocument()
    })

    test('shows the new values when nothing was changed', async () => {
      const { showSheet } = await renderSheet(oidcProvider)
      showSheet(refreshedProvider)

      expect(screen.getByLabelText('Display Name')).toHaveValue('Bank 2')
      expect(screen.getByLabelText('Custom claims')).toHaveValue('groups')
    })

    test('starts from the saved values when it is opened again', async () => {
      const { setField, showSheet } = await renderSheet(oidcProvider)
      await setField('Custom claims', 'ssn, country')
      showSheet(oidcProvider, false)
      showSheet(refreshedProvider)

      expect(await screen.findByLabelText('Custom claims')).toHaveValue('groups')
    })

    test('starts from the saved values when it switches to another provider', async () => {
      const { setField, showSheet } = await renderSheet(oidcProvider)
      await setField('Custom claims', 'ssn, country')
      showSheet({ ...refreshedProvider, id: 'other-id' })

      expect(screen.getByLabelText('Custom claims')).toHaveValue('groups')
    })
  })
})
