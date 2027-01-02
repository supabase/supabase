import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import { InvoicesSettings } from './InvoicesSettings'
import type { InvoicesData } from '@/data/invoices/invoices-query'
import { MANAGED_BY } from '@/lib/constants/infrastructure'
import { createMockOrganization, render } from '@/tests/helpers'
import { addAPIMock } from '@/tests/lib/msw'

type Invoice = NonNullable<InvoicesData>[number]

mockIntersectionObserver()

const { mockSelectedOrganization, mockInvoicesQuery, mockInvoicesCountQuery } = vi.hoisted(() => ({
  mockSelectedOrganization: vi.fn(),
  mockInvoicesQuery: vi.fn(),
  mockInvoicesCountQuery: vi.fn(),
}))

vi.mock('@/hooks/misc/useSelectedOrganization', () => ({
  useSelectedOrganizationQuery: () => ({ data: mockSelectedOrganization() }),
}))

vi.mock('@/data/invoices/invoices-query', () => ({
  useInvoicesQuery: () => mockInvoicesQuery(),
}))

vi.mock('@/data/invoices/invoices-count-query', () => ({
  useInvoicesCountQuery: () => mockInvoicesCountQuery(),
}))

vi.mock('@/data/invoices/invoice-receipt-query', () => ({
  getInvoiceReceipt: vi.fn(),
}))

vi.mock('@/components/ui/PartnerManagedResource', () => ({
  default: () => <div data-testid="partner-managed-resource" />,
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

const createMockInvoice = (details: Partial<Invoice> = {}): Invoice => ({
  id: 'in_123',
  number: 'ABCD-0001',
  amount_due: 0,
  amount_refunded_cents: 0,
  credit_notes_applied_cents: 0,
  payment_details: null,
  total_cents: 0,
  invoice_pdf: 'https://example.com/invoice.pdf',
  payment_attempted: false,
  payment_is_processing: false,
  period_end: 1_700_000_000,
  prepaid_credits_applied_cents: 0,
  status: 'draft',
  subscription: null,
  subtotal: 0,
  ...details,
})

const createMockInvoiceWithoutPdf = (): Invoice => {
  return createMockInvoice({
    invoice_pdf: null,
  })
}

describe('InvoicesSettings', () => {
  beforeEach(() => {
    mockSelectedOrganization.mockReturnValue(
      createMockOrganization({
        slug: 'stripe-org',
        billing_partner: null,
        integration_source: 'stripe_projects',
        managed_by: MANAGED_BY.STRIPE_PROJECTS,
      })
    )
    mockInvoicesCountQuery.mockReturnValue({ data: 0, isError: false })
    mockInvoicesQuery.mockReturnValue({
      data: [],
      error: null,
      isPending: false,
      isError: false,
    })
  })

  it('shows invoices in Studio for Stripe-connected orgs', () => {
    render(<InvoicesSettings />)

    expect(screen.queryByTestId('partner-managed-resource')).not.toBeInTheDocument()
    expect(screen.getByText('No invoices for this organization yet')).toBeInTheDocument()
  })

  it('still routes billing-partner orgs to the partner-managed resource', () => {
    mockSelectedOrganization.mockReturnValue(
      createMockOrganization({
        slug: 'aws-org',
        billing_partner: 'aws_marketplace',
        managed_by: MANAGED_BY.AWS_MARKETPLACE,
      })
    )

    render(<InvoicesSettings />)

    expect(screen.getByTestId('partner-managed-resource')).toBeInTheDocument()
  })

  it('keeps the download button clickable when the listed invoice has no PDF', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    onTestFinished(() => openSpy.mockRestore())
    mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
    mockInvoicesQuery.mockReturnValue({
      data: [createMockInvoiceWithoutPdf()],
      error: null,
      isPending: false,
      isError: false,
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/billing/invoices/:invoice_id',
      response: createMockInvoice({ invoice_pdf: 'https://example.com/on-demand.pdf' }),
    })

    render(<InvoicesSettings />)
    const downloadButton = screen.getByRole('button', {
      name: 'Download invoice PDF for ABCD-0001',
    })
    expect(downloadButton).not.toBeAriaDisabled()
    await userEvent.click(downloadButton)

    await waitFor(() =>
      expect(openSpy).toHaveBeenCalledWith('https://example.com/on-demand.pdf', '_blank')
    )
  })

  it('shows an error when the fetched invoice has no PDF', async () => {
    mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
    mockInvoicesQuery.mockReturnValue({
      data: [createMockInvoice()],
      error: null,
      isPending: false,
      isError: false,
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/billing/invoices/:invoice_id',
      response: createMockInvoiceWithoutPdf(),
    })

    render(<InvoicesSettings />)
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Download invoice PDF for ABCD-0001',
      })
    )

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Invoice PDF is not available yet. Please try again later.'
      )
    )
  })

  it.each([
    { refunded: 0, label: 'Paid', tooltip: /has been paid successfully/ },
    { refunded: 1050, label: 'Partial refund', tooltip: /^\$10\.50 refunded$/ },
    { refunded: 2500, label: 'Refunded', tooltip: /^\$25\.00 refunded$/ },
  ])(
    'shows "$label" when $refunded of 2500 cents was refunded',
    async ({ refunded, label, tooltip }) => {
      mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
      mockInvoicesQuery.mockReturnValue({
        data: [
          createMockInvoice({
            status: 'paid',
            amount_due: 2500,
            total_cents: 2500,
            subtotal: 2500,
            amount_refunded_cents: refunded,
          }),
        ],
        error: null,
        isPending: false,
        isError: false,
      })

      render(<InvoicesSettings />)
      await userEvent.hover(screen.getByRole('button', { name: label }))

      expect(await screen.findByRole('tooltip')).toHaveTextContent(tooltip)
    }
  )
})
