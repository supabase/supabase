import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { InvoicesSettings } from './InvoicesSettings'
import { getInvoice } from '@/data/invoices/invoice-query'
import type { InvoicesData } from '@/data/invoices/invoices-query'
import { MANAGED_BY } from '@/lib/constants/infrastructure'
import { createMockOrganization, render } from '@/tests/helpers'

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

vi.mock('@/data/invoices/invoice-query', () => ({
  getInvoice: vi.fn(),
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

  it('disables the download button for invoices without a PDF', () => {
    mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
    mockInvoicesQuery.mockReturnValue({
      data: [createMockInvoiceWithoutPdf()],
      error: null,
      isPending: false,
      isError: false,
    })

    render(<InvoicesSettings />)

    expect(
      screen.getByRole('button', { name: 'Download invoice PDF for ABCD-0001' })
    ).toBeAriaDisabled()
  })

  it('shows an error when the fetched invoice has no PDF', async () => {
    mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
    mockInvoicesQuery.mockReturnValue({
      data: [createMockInvoice()],
      error: null,
      isPending: false,
      isError: false,
    })
    vi.mocked(getInvoice).mockResolvedValue(createMockInvoiceWithoutPdf())

    render(<InvoicesSettings />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Download invoice PDF for ABCD-0001' })
    )

    expect(toast.error).toHaveBeenCalledWith(
      'Invoice PDF is not available yet. Please try again later.'
    )
  })

  describe('amounts and payment method', () => {
    const card = {
      type: 'card' as const,
      card: {
        brand: 'visa',
        country: 'US',
        exp_month: 8,
        exp_year: 2028,
        fingerprint: null,
        funding: 'credit',
        last4: '4242',
      },
    }

    const renderInvoice = (invoice: Invoice) => {
      mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
      mockInvoicesQuery.mockReturnValue({
        data: [invoice],
        error: null,
        isPending: false,
        isError: false,
      })
      render(<InvoicesSettings />)
    }

    it('shows the total and card without adjustments', () => {
      renderInvoice(
        createMockInvoice({
          subtotal: 2500,
          amount_due: 2500,
          total_cents: 2500,
          payment_details: card,
        })
      )

      expect(screen.getByText('$25.00')).toBeInTheDocument()
      expect(screen.getByText('Paid with Visa ending in 4242')).toBeInTheDocument()
      expect(screen.getByText('Expires 08/28')).toBeInTheDocument()
    })

    it('shows prepaid credits only when the invoice is fully covered', () => {
      renderInvoice(
        createMockInvoice({
          subtotal: 100000,
          total_cents: 0,
          prepaid_credits_applied_cents: 100000,
        })
      )

      expect(screen.getByText('Paid with prepaid credits')).toBeInTheDocument()
      expect(screen.getByText('$1,000.00')).toBeInTheDocument()
      expect(screen.getByText('$0.00')).toBeInTheDocument()
    })

    it('strikes the subtotal when credits are applied with a card', () => {
      renderInvoice(
        createMockInvoice({
          subtotal: 5000,
          credit_notes_applied_cents: 1000,
          amount_due: 4000,
          total_cents: 5000,
          payment_details: card,
        })
      )

      expect(screen.getByText('$50.00')).toHaveClass('line-through')
      expect(screen.getByText('$40.00').closest('[tabindex="0"]')).toBeInTheDocument()
      expect(screen.getByText('Paid with Visa ending in 4242')).toBeInTheDocument()
    })

    it('lists each source with its amount for credits plus prepaid plus card', () => {
      renderInvoice(
        createMockInvoice({
          subtotal: 10000,
          credit_notes_applied_cents: 2000,
          prepaid_credits_applied_cents: 3000,
          amount_due: 5000,
          total_cents: 7000,
          payment_details: card,
        })
      )

      expect(screen.getByText('Paid with Visa ending in 4242')).toBeInTheDocument()
      expect(screen.getByText('Paid with prepaid credits')).toBeInTheDocument()
      expect(screen.getByText('$50.00 charged')).toBeInTheDocument()
      expect(screen.getByText('$30.00 applied')).toBeInTheDocument()
    })

    it('omits the payment sub-line when there is no payment method data', () => {
      renderInvoice(createMockInvoice({ subtotal: 2500, amount_due: 2500, total_cents: 2500 }))

      expect(screen.queryByText(/Paid with/)).not.toBeInTheDocument()
      expect(screen.getAllByRole('row')).toHaveLength(2)
    })
  })

  it('shows tax and post-tax credits in the amount breakdown', async () => {
    mockInvoicesCountQuery.mockReturnValue({ data: 1, isError: false })
    mockInvoicesQuery.mockReturnValue({
      data: [
        createMockInvoice({
          subtotal: 50000,
          credit_notes_applied_cents: 10000,
          amount_due: 44500,
          total_cents: 50000,
          payment_details: null,
        }),
      ],
      error: null,
      isPending: false,
      isError: false,
    })

    render(<InvoicesSettings />)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()

    const trigger = screen.getByText('$445.00').closest('[tabindex="0"]') as HTMLElement
    trigger.focus()

    expect((await screen.findAllByText('+$45.00')).length).toBeGreaterThan(0)
    expect((await screen.findAllByText('−$100.00')).length).toBeGreaterThan(0)
  })
})
