import { ScrollTextIcon } from 'lucide-react'
import { toast } from 'sonner'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useInvoiceGetMutation } from '@/data/invoices/invoice-get-mutation'

interface InvoiceDownloadButtonProps {
  slug?: string
  invoiceId: string
  invoiceNumber: string | null
}

export const InvoiceDownloadButton = ({
  slug,
  invoiceId,
  invoiceNumber,
}: InvoiceDownloadButtonProps) => {
  const { mutate: fetchInvoice, isPending } = useInvoiceGetMutation({
    onSuccess(invoice) {
      if (invoice?.invoice_pdf) {
        window.open(invoice.invoice_pdf, '_blank')
      } else {
        toast.error('Invoice PDF is not available yet. Please try again later.')
      }
    },
  })

  return (
    <ButtonTooltip
      variant="outline"
      className="w-7"
      icon={<ScrollTextIcon size={16} strokeWidth={1.5} />}
      aria-label={`Download invoice PDF for ${invoiceNumber}`}
      loading={isPending}
      disabled={isPending}
      onClick={() => fetchInvoice({ slug, invoiceId })}
      tooltip={{ content: { side: 'bottom', text: 'Download invoice' } }}
    />
  )
}
