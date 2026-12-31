import { act, waitFor } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { useOrganizationRestrictions } from './useOrganizationRestrictions'
import { RESTRICTION_MESSAGES } from '@/components/interfaces/Organization/restriction.constants'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type OverdueInvoiceCount = components['schemas']['OverdueInvoiceCount_Output']

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useParams: () => ({ slug: 'mine' }), useIsLoggedIn: () => true }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, IS_PLATFORM: true }
})

const ORGANIZATIONS = [
  createMockOrganizationResponse({ id: 1, name: 'Mine', slug: 'mine' }),
  createMockOrganizationResponse({ id: 2, name: 'Zeta', slug: 'zeta' }),
  createMockOrganizationResponse({ id: 3, name: 'Acme', slug: 'acme' }),
]

const mockEndpoints = (
  overdueInvoices: OverdueInvoiceCount[],
  organizations: OrganizationResponse[]
) => {
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: () => HttpResponse.json<OrganizationResponse[]>(organizations),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/stripe/invoices/overdue',
    response: () => HttpResponse.json<OverdueInvoiceCount[]>(overdueInvoices),
  })
}

const renderWarnings = async (
  overdueInvoices: OverdueInvoiceCount[],
  mine: Partial<OrganizationResponse> = {}
) => {
  mockEndpoints(overdueInvoices, [{ ...ORGANIZATIONS[0], ...mine }, ...ORGANIZATIONS.slice(1)])
  const { result } = customRenderHook(() => useOrganizationRestrictions(), {
    profileContext: createMockProfileContext(),
  })
  // Wait for both queries: the selected org and the overdue invoices
  await waitFor(() => expect(result.current.org?.slug).toBe('mine'))
  return result
}

type Result = Awaited<ReturnType<typeof renderWarnings>>

const getTitles = (result: Result) => result.current.warnings.map(({ title }) => title)

const getOtherOrgsWarning = (result: Result) =>
  result.current.warnings.find(
    ({ title }) => title === RESTRICTION_MESSAGES.OVERDUE_INVOICES_FROM_OTHER_ORGS.title
  )

beforeEach(() => {
  window.localStorage.clear()
})

describe('useOrganizationRestrictions: order and dismissal', () => {
  test('ranks the notices from the grace period to missing billing information', async () => {
    const result = await renderWarnings(
      [
        { organization_id: 2, overdue_invoice_count: 1 },
        { organization_id: 1, overdue_invoice_count: 1 },
      ],
      {
        plan: { id: 'pro', name: 'Pro' },
        restriction_status: 'grace_period',
        organization_missing_address: true,
      }
    )

    await waitFor(() =>
      expect(getTitles(result)).toEqual([
        RESTRICTION_MESSAGES.GRACE_PERIOD.title,
        RESTRICTION_MESSAGES.OVERDUE_INVOICES.title,
        RESTRICTION_MESSAGES.OVERDUE_INVOICES_FROM_OTHER_ORGS.title,
        RESTRICTION_MESSAGES.MISSING_BILLING_INFORMATION.title,
      ])
    )
  })

  test('does not ask a free organization for a billing address', async () => {
    const result = await renderWarnings([{ organization_id: 1, overdue_invoice_count: 1 }], {
      organization_missing_address: true,
    })

    await waitFor(() =>
      expect(getTitles(result)).toEqual([RESTRICTION_MESSAGES.OVERDUE_INVOICES.title])
    )
  })

  test('hides a dismissed invoice notice until another invoice is overdue', async () => {
    const first = await renderWarnings([{ organization_id: 1, overdue_invoice_count: 1 }])
    await waitFor(() => expect(first.current.warnings).toHaveLength(1))
    act(() => first.current.warnings[0].onDismiss?.())
    await waitFor(() => expect(first.current.warnings).toHaveLength(0))

    const second = await renderWarnings([{ organization_id: 1, overdue_invoice_count: 2 }])
    await waitFor(() =>
      expect(getTitles(second)).toEqual([RESTRICTION_MESSAGES.OVERDUE_INVOICES.title])
    )
  })

  test('a restriction cannot be dismissed', async () => {
    const result = await renderWarnings([], { restriction_status: 'restricted' })
    await waitFor(() => expect(result.current.warnings).toHaveLength(1))
    expect(result.current.warnings[0].onDismiss).toBeUndefined()
  })
})

describe('useOrganizationRestrictions: overdue invoices in other organizations', () => {
  test('names the other organization with overdue invoices', async () => {
    const result = await renderWarnings([{ organization_id: 2, overdue_invoice_count: 1 }])

    await waitFor(() => expect(getOtherOrgsWarning(result)?.description).toContain('Zeta'))
    expect(getOtherOrgsWarning(result)?.action.href).toBe('/org/zeta/billing#invoices')
    expect(getOtherOrgsWarning(result)?.description).not.toContain('other')
  })

  test('links to the organizations list when the other organization is not in it', async () => {
    const result = await renderWarnings([{ organization_id: 99, overdue_invoice_count: 1 }])

    await waitFor(() => expect(getOtherOrgsWarning(result)?.action.href).toBe('/organizations'))
  })

  test('names the first organization alphabetically and counts the rest', async () => {
    const result = await renderWarnings([
      { organization_id: 2, overdue_invoice_count: 1 },
      { organization_id: 3, overdue_invoice_count: 1 },
    ])

    await waitFor(() => expect(getOtherOrgsWarning(result)?.description).toContain('Acme'))
    expect(getOtherOrgsWarning(result)?.description).toContain('and 1 other')
    expect(getOtherOrgsWarning(result)?.description).not.toContain('Zeta')
  })

  test('counts an organization once however many invoices it has overdue', async () => {
    const result = await renderWarnings([
      { organization_id: 3, overdue_invoice_count: 4 },
      { organization_id: 3, overdue_invoice_count: 1 },
    ])

    await waitFor(() => expect(getOtherOrgsWarning(result)?.description).toContain('Acme'))
    expect(getOtherOrgsWarning(result)?.description).not.toContain('other')
  })

  test('does not list the current organization as an other organization', async () => {
    const result = await renderWarnings([
      { organization_id: 1, overdue_invoice_count: 1 },
      { organization_id: 2, overdue_invoice_count: 1 },
    ])

    await waitFor(() => expect(getOtherOrgsWarning(result)?.description).toContain('Zeta'))
    expect(getOtherOrgsWarning(result)?.description).not.toContain('Mine')
    expect(getOtherOrgsWarning(result)?.description).not.toContain('other')
    // The current organization's own overdue invoices get their own banner
    expect(getTitles(result)).toContain(RESTRICTION_MESSAGES.OVERDUE_INVOICES.title)
  })

  test('shows no other-organizations banner when only the current organization is overdue', async () => {
    const result = await renderWarnings([{ organization_id: 1, overdue_invoice_count: 1 }])

    await waitFor(() =>
      expect(getTitles(result)).toContain(RESTRICTION_MESSAGES.OVERDUE_INVOICES.title)
    )
    expect(getOtherOrgsWarning(result)).toBeUndefined()
  })
})
