import { OAuthScope } from '@supabase/shared-types/out/constants'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents } from 'api-types'
import { FeatureFlagContext } from 'common'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { PublishAppSidePanel } from '.'
import type { OAuthApp } from '@/data/oauth/oauth-apps-query'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'
import { renderRoute } from '@/tests/lib/route-render'

type OrganizationResponse = platformComponents['schemas']['OrganizationSlugResponse_Output'] & {
  is_trusted_partner?: boolean
}
type CreateResponse = platformComponents['schemas']['CreateOAuthAppResponse_Output']
type UpdateResponse = Omit<
  platformComponents['schemas']['PutOAuthAppResponse_Output'],
  'scopes'
> & { scopes?: OAuthScope[] }

const savedApp: OAuthApp = {
  id: 'test-app',
  registration_type: 'manual',
  name: 'Example Partner',
  website: 'https://example.com',
  redirect_uris: ['https://example.com/callback'],
  grant_kind: 'organization_bound',
  project_scoping_mode: false,
  scopes: [OAuthScope.DATABASE_READ, OAuthScope.DATABASE_TOKEN_ACCESS_READ],
}

const renderApp = async ({
  app,
  isTrustedPartner,
  scopedPublishing = true,
  eligibilityFails = false,
}: {
  app?: OAuthApp
  isTrustedPartner?: boolean
  scopedPublishing?: boolean
  eligibilityFails?: boolean
} = {}) => {
  const onClose = vi.fn()
  const eligibilityResponse = new Promise<void>((resolve) => {
    const handleResponse = ({ request }: { request: Request }) => {
      if (new URL(request.url).pathname.endsWith('/platform/organizations/test-org')) {
        mswServer.events.removeListener('response:mocked', handleResponse)
        resolve()
      }
    }
    mswServer.events.on('response:mocked', handleResponse)
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug',
    response: () => {
      if (eligibilityFails)
        return HttpResponse.json<APIErrorBody>(
          { message: 'Failed to retrieve organization' },
          { status: 500 }
        )
      return HttpResponse.json<OrganizationResponse>({
        ...createMockOrganizationResponse({ slug: 'test-org' }),
        has_oriole_project: false,
        created_at: '2026-11-01T00:00:00Z',
        ...(isTrustedPartner === undefined ? {} : { is_trusted_partner: isTrustedPartner }),
      })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/oauth/apps/:app_id/client-secrets',
    response: { client_secrets: [] },
  })
  mockPermissions(NO_PERMISSIONS)
  const AppRoute = createRoute({
    getParentRoute: () => createRootRoute(),
    path: 'apps',
    component: () => (
      <FeatureFlagContext.Provider
        value={{
          configcat: { enableScopedOAuthPublish: scopedPublishing },
          posthog: {},
          hasLoaded: true,
        }}
      >
        <PublishAppSidePanel
          visible
          selectedApp={app}
          onClose={onClose}
          onCreateSuccess={() => {}}
        />
      </FeatureFlagContext.Provider>
    ),
  })
  await renderRoute(AppRoute, { routeId: '/org/$slug/apps', url: '/org/test-org/apps' })
  await act(async () => eligibilityResponse)
  return { onClose }
}

const chooseAccess = async (name: string, access: string) => {
  await userEvent.click(await screen.findByRole('combobox', { name }))
  const list = await screen.findByRole('listbox')
  const option = within(list).getByRole('option', { name: access })
  await waitFor(() => expect(option).toBeEnabled())
  await userEvent.click(option)
}

describe('Direct database access in OAuth app settings', () => {
  test('requires database management read access without changing either permission automatically', async () => {
    await renderApp({ app: savedApp, isTrustedPartner: true })
    const confirm = screen.getByRole('button', { name: 'Confirm' })

    await chooseAccess('Database management', 'Write')
    expect(
      screen.getByText(
        'This permission also requires “Database management” to have at least read access.'
      )
    ).toBeVisible()
    expect(confirm).toBeEnabled()
    fireEvent.click(confirm)
    expect(await screen.findByText('Fix the errors above to continue.')).toBeVisible()
    expect(screen.getByRole('combobox', { name: 'Direct database access' })).toHaveTextContent(
      'Read only'
    )

    await chooseAccess('Database management', 'Read and write')
    expect(
      screen.queryByText(
        'This permission also requires “Database management” to have at least read access.'
      )
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Fix the errors above to continue.')).not.toBeInTheDocument()
    expect(confirm).toBeEnabled()

    await chooseAccess('Direct database access', 'No access')
    await chooseAccess('Database management', 'No access')
    await chooseAccess('Direct database access', 'Read only')
    expect(
      screen.getByText(
        'This permission also requires “Database management” to have at least read access.'
      )
    ).toBeVisible()
    expect(confirm).toBeEnabled()
    fireEvent.click(confirm)
    expect(await screen.findByText('Fix the errors above to continue.')).toBeVisible()
    expect(screen.getByRole('combobox', { name: 'Database management' })).toHaveTextContent(
      'No access'
    )

    await chooseAccess('Direct database access', 'No access')
    expect(
      screen.queryByText(
        'This permission also requires “Database management” to have at least read access.'
      )
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Fix the errors above to continue.')).not.toBeInTheDocument()
    expect(confirm).toBeEnabled()
  })

  test.each([false, undefined])(
    'hides the permission unless the backend confirms eligibility (%s)',
    async (isTrustedPartner) => {
      await renderApp({ isTrustedPartner })
      await screen.findByRole('combobox', { name: 'Database management' })
      expect(
        screen.queryByRole('combobox', { name: 'Direct database access' })
      ).not.toBeInTheDocument()
    }
  )

  test('saves the renamed scopes when publishing an eligible organization app', async () => {
    const requests: unknown[] = []
    addAPIMock({
      method: 'post',
      path: '/platform/organizations/:slug/oauth/apps',
      response: async ({ request }) => {
        requests.push(await request.json())
        return HttpResponse.json<CreateResponse>({
          id: 'new-app',
          client_id: 'new-app',
          client_secret: 'secret',
          client_secret_expires_at: 0,
          redirect_uris: ['https://example.com/callback'],
        })
      },
    })
    const { onClose } = await renderApp({ isTrustedPartner: true })
    fireEvent.change(await screen.findByRole('textbox', { name: 'Application name' }), {
      target: { value: 'Example Partner' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Website URL' }), {
      target: { value: 'https://example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('e.g https://my-website.com'), {
      target: { value: 'https://example.com/callback' },
    })
    await chooseAccess('Database management', 'Read only')
    await chooseAccess('Direct database access', 'Read and write')
    expect(screen.getByRole('radio', { name: /Each member, for themselves/ })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
    expect(requests).toEqual([
      expect.objectContaining({
        grant_kind: 'organization_bound',
        scopes: ['database:read', 'database_token_access:read', 'database_token_access:write'],
      }),
    ])
  })

  test.each([
    { access: 'No access', expectedScopes: ['database:read'], isEligible: true },
    { access: 'No access', expectedScopes: ['database:read'], isEligible: false },
    {
      access: 'Read and write',
      isEligible: true,
      expectedScopes: [
        'database:read',
        'database_token_access:read',
        'database_token_access:write',
      ],
    },
  ])(
    'loads a saved level and updates it to $access without changing other scopes',
    async ({ access, expectedScopes, isEligible }) => {
      const requests: unknown[] = []
      addAPIMock({
        method: 'put',
        path: '/platform/organizations/:slug/oauth/apps/:id',
        response: async ({ request }) => {
          requests.push(await request.json())
          return HttpResponse.json<UpdateResponse>({
            ...savedApp,
            client_id: 'test-app',
            created_at: '2026-11-01T00:00:00Z',
            redirect_uris: ['https://example.com/callback'],
            grant_kind: 'organization_bound',
            project_scoping_mode: false,
            allow_partial_grants: false,
          })
        },
      })
      const { onClose } = await renderApp({ app: savedApp, isTrustedPartner: isEligible })
      const directAccess = await screen.findByRole('combobox', { name: 'Direct database access' })
      expect(directAccess).toHaveTextContent('Read only')
      if (!isEligible) {
        expect(
          screen.getByText(/Direct database access is unavailable for this organization/)
        ).toBeVisible()
      }
      await chooseAccess('Direct database access', access)
      const memberChoice = screen.getByRole('radio', { name: /Each member, for themselves/ })
      if (access === 'No access') expect(memberChoice).toBeEnabled()
      else expect(memberChoice).toBeDisabled()
      fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
      expect(requests).toEqual([expect.objectContaining({ scopes: expectedScopes })])
    }
  )

  test('allows only removing existing database access when eligibility cannot be loaded', async () => {
    await renderApp({ app: savedApp, eligibilityFails: true })
    await userEvent.click(await screen.findByRole('combobox', { name: 'Direct database access' }))
    const list = await screen.findByRole('listbox')
    expect(within(list).getByRole('option', { name: 'No access' })).not.toBeAriaDisabled()
    expect(within(list).getByRole('option', { name: 'Read only' })).toBeAriaDisabled()
    expect(within(list).getByRole('option', { name: 'Read and write' })).toBeAriaDisabled()
  })

  test('disables direct database access when a new app switches to member authorization', async () => {
    await renderApp({ isTrustedPartner: true })
    expect(await screen.findByRole('combobox', { name: 'Direct database access' })).toBeEnabled()
    fireEvent.click(screen.getByRole('radio', { name: /Each member, for themselves/ }))
    expect(screen.getByRole('combobox', { name: 'Direct database access' })).toBeDisabled()
  })

  test('updates the member authorization status when direct access changes', async () => {
    await renderApp({ isTrustedPartner: true })
    const approval = within(await screen.findByRole('group', { name: 'Who approves access?' }))
    const memberChoice = approval.getByRole('radio', { name: 'Each member, for themselves' })
    const status = approval.getByRole('status')
    expect(status).toBeEmptyDOMElement()

    await chooseAccess('Direct database access', 'Read only')
    expect(memberChoice).toBeDisabled()
    expect(status).toHaveTextContent(
      'Remove direct database access before switching to member authorization.'
    )

    await chooseAccess('Direct database access', 'No access')
    expect(memberChoice).toBeEnabled()
    expect(status).toBeInTheDocument()
    expect(status).toBeEmptyDOMElement()
  })

  test('scrolls to the direct database access field from the member authorization hint', async () => {
    const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView')
    await renderApp({ isTrustedPartner: true })
    await chooseAccess('Direct database access', 'Read only')

    const approval = within(screen.getByRole('group', { name: 'Who approves access?' }))
    scrollIntoView.mockClear()
    fireEvent.click(approval.getByRole('button', { name: 'direct database access' }))

    expect(scrollIntoView).toHaveBeenCalledTimes(1)
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('direct-database-access'))
  })

  test('keeps direct database access unavailable for a member-bound app', async () => {
    await renderApp({
      app: { ...savedApp, grant_kind: 'member_bound', scopes: [OAuthScope.DATABASE_READ] },
      isTrustedPartner: true,
    })
    expect(await screen.findByRole('combobox', { name: 'Direct database access' })).toBeDisabled()
    expect(screen.getByText(/This app uses each person’s permissions/)).toBeVisible()
  })

  test('uses the saved grant kind when scoped publishing is disabled', async () => {
    await renderApp({
      app: { ...savedApp, grant_kind: 'member_bound', scopes: [OAuthScope.DATABASE_READ] },
      isTrustedPartner: true,
      scopedPublishing: false,
    })
    expect(await screen.findByRole('combobox', { name: 'Direct database access' })).toBeDisabled()
  })
})
