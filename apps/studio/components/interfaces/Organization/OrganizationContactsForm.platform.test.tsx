import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents } from 'api-types'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { OrganizationContactsForm } from './OrganizationContactsForm'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { allPermissionsFor } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrganizationResponse = platformComponents['schemas']['OrganizationResponse_Output']
type OrganizationSlugResponse = platformComponents['schemas']['OrganizationSlugResponse_Output']
type UpdateOrganizationResponse = platformComponents['schemas']['UpdateOrganizationResponse_Output']

const SLUG = 'my-org'

// The permission check reads the organization slug through the shared `useParams`
vi.mock('common', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('common')
  return { ...actual, useIsLoggedIn: () => true, useParams: () => ({ slug: SLUG }) }
})

const organization = createMockOrganizationResponse({ slug: SLUG })

function mockOrganization(contacts: OrganizationSlugResponse['organization_contacts']) {
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: () => HttpResponse.json<OrganizationResponse[]>([organization]),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug',
    response: () =>
      HttpResponse.json<OrganizationSlugResponse>({
        ...organization,
        has_oriole_project: false,
        created_at: '2026-11-01T00:00:00Z',
        is_trusted_partner: false,
        organization_contacts: contacts,
      }),
  })
}

function mockUpdate() {
  const bodies: unknown[] = []
  addAPIMock({
    method: 'patch',
    path: '/platform/organizations/:slug',
    response: async ({ request }) => {
      const body = (await request.json()) as {
        organization_contacts: Partial<UpdateOrganizationResponse['organization_contacts']>
      }
      bodies.push(body)
      return HttpResponse.json<UpdateOrganizationResponse>({
        id: organization.id,
        slug: SLUG,
        name: organization.name,
        stripe_customer_id: 'stripe-1',
        opt_in_tags: [],
        organization_contacts: { security: null, abuse: null, ...body.organization_contacts },
      })
    },
  })
  return bodies
}

async function renderForm() {
  customRender(<OrganizationContactsForm />, {
    initialUrl: `/org/${SLUG}/security`,
    profileContext: createMockProfileContext(),
  })
  const security = await screen.findByLabelText('Security contact')
  await waitFor(() => expect(security).toBeEnabled())
  return { security, abuse: screen.getByLabelText('Abuse contact') }
}

describe('OrganizationContactsForm', () => {
  beforeEach(() => {
    mockPermissions(allPermissionsFor([SLUG]))
  })

  it.each([
    ['neither contact is set', { security: null, abuse: null }],
    ['one contact is not set', { security: 'security@example.com', abuse: null }],
  ])('shows the default contact note when %s', async (_, contacts) => {
    mockOrganization(contacts)
    await renderForm()

    expect(screen.getByText('Owners are the default contact')).toBeInTheDocument()
    expect(
      screen.getByText(
        "If you don't set a contact, we send its emails to your organization's owners."
      )
    ).toBeInTheDocument()
  })

  it('hides the default contact note when both contacts are set', async () => {
    mockOrganization({ security: 'security@example.com', abuse: 'abuse@example.com' })
    await renderForm()

    expect(screen.queryByText('Owners are the default contact')).not.toBeInTheDocument()
  })

  it('sends only the contact that changed', async () => {
    mockOrganization({ security: 'old@example.com', abuse: 'abuse@example.com' })
    const bodies = mockUpdate()
    const { security, abuse } = await renderForm()
    expect(security).toHaveValue('old@example.com')
    expect(abuse).toHaveValue('abuse@example.com')

    await userEvent.clear(security)
    await userEvent.click(security)
    await userEvent.paste('new@example.com')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(bodies).toEqual([{ organization_contacts: { security: 'new@example.com' } }])
    )
  })

  it('removes a contact that is cleared', async () => {
    mockOrganization({ security: 'security@example.com', abuse: 'abuse@example.com' })
    const bodies = mockUpdate()
    const { abuse } = await renderForm()

    await userEvent.clear(abuse)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(bodies).toEqual([{ organization_contacts: { abuse: null } }]))
  })

  it('rejects an address that is not valid', async () => {
    mockOrganization({ security: null, abuse: null })
    const bodies = mockUpdate()
    const { security } = await renderForm()

    await userEvent.click(security)
    await userEvent.paste('not-an-email')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(bodies).toEqual([])
  })
})
