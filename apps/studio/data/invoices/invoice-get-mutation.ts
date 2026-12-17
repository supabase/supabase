import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";

import { get, handleError } from "@/data/fetchers";
import type { StudioError } from "@/lib/errors/studio-errors";

export type InvoiceGetVariables = {
  invoiceId: string;
  slug?: string;
};

// GETting the invoice may fetch and resync the invoice_pdf, so this is not cacheable.
async function getInvoice({ invoiceId, slug }: InvoiceGetVariables) {
  if (!invoiceId) throw new Error("Invoice ID is required");
  if (!slug) throw new Error("Slug is required");

  const { data, error } = await get(
    `/platform/organizations/{slug}/billing/invoices/{invoice_id}`,
    { params: { path: { invoice_id: invoiceId, slug } } },
  );

  if (error) handleError(error);
  return data;
}

type InvoiceGetData = Awaited<ReturnType<typeof getInvoice>>;

export const useInvoiceGetMutation = ({
  onError,
  ...options
}: Omit<
  UseMutationOptions<InvoiceGetData, StudioError, InvoiceGetVariables>,
  "mutationFn"
> = {}) =>
  useMutation<InvoiceGetData, StudioError, InvoiceGetVariables>({
    mutationFn: getInvoice,
    async onError(error, variables, context, mutationContext) {
      if (onError === undefined)
        toast.error(`Failed to fetch the selected invoice: ${error.message}`);
      else await onError(error, variables, context, mutationContext);
    },
    ...options,
  });
