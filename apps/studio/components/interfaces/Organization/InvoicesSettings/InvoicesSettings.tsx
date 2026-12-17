import dayjs from "dayjs";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ReceiptIcon,
  ScrollTextIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardFooter,
  cn,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "ui";
import { ShimmeringLoader } from "ui-patterns/ShimmeringLoader";

import { InvoiceAmountCell } from "./InvoiceAmountCell";
import InvoicePayButton from "./InvoicePayButton";
import { InvoicePaymentMethod } from "./InvoicePaymentMethod";
import {
  getInvoiceAmounts,
  getInvoicePaymentParts,
} from "./InvoicesSettings.utils";
import { InvoiceStatus } from "@/components/interfaces/Billing/Invoices.types";
import InvoiceStatusBadge from "@/components/interfaces/Billing/InvoiceStatusBadge";
import { AlertError } from "@/components/ui/AlertError";
import { ButtonTooltip } from "@/components/ui/ButtonTooltip";
import PartnerManagedResource from "@/components/ui/PartnerManagedResource";
import { getInvoice } from "@/data/invoices/invoice-query";
import { getInvoiceReceipt } from "@/data/invoices/invoice-receipt-query";
import { useInvoicesCountQuery } from "@/data/invoices/invoices-count-query";
import { useInvoicesQuery } from "@/data/invoices/invoices-query";
import { isPartnerBillingOrganization } from "@/data/organizations/managed-by-utils";
import type { Organization } from "@/data/organizations/organizations-query";
import { useSelectedOrganizationQuery } from "@/hooks/misc/useSelectedOrganization";
import { MANAGED_BY } from "@/lib/constants/infrastructure";

const PAGE_LIMIT = 5;

const getPartnerManagedResourceCta = (selectedOrganization: Organization) => {
  if (selectedOrganization.managed_by === MANAGED_BY.VERCEL_MARKETPLACE) {
    return {
      installationId: selectedOrganization?.partner_id,
      path: "/invoices",
    };
  }
  if (selectedOrganization.managed_by === MANAGED_BY.AWS_MARKETPLACE) {
    return {
      organizationSlug: selectedOrganization?.slug,
      overrideUrl: "https://console.aws.amazon.com/billing/home#/bills",
    };
  }
};
export const InvoicesSettings = () => {
  const [page, setPage] = useState(1);

  const { data: selectedOrganization } = useSelectedOrganizationQuery();
  const slug = selectedOrganization?.slug;
  const isPartnerBilledOrganization = isPartnerBillingOrganization(
    selectedOrganization?.billing_partner,
  );

  const { ref, inView } = useInView({ triggerOnce: true });

  const offset = (page - 1) * PAGE_LIMIT;

  const { data: count, isError: isErrorCount } = useInvoicesCountQuery(
    {
      slug,
    },
    { enabled: !isPartnerBilledOrganization && inView },
  );
  const {
    data,
    error,
    isPending: isLoading,
    isError,
  } = useInvoicesQuery(
    {
      slug,
      offset,
      limit: PAGE_LIMIT,
    },
    { enabled: !isPartnerBilledOrganization && inView },
  );
  const invoices = data || [];

  useEffect(() => {
    setPage(1);
  }, [slug]);

  const fetchInvoice = async (id: string) => {
    try {
      const invoice = await getInvoice({ invoiceId: id, slug });
      if (invoice?.invoice_pdf) {
        window.open(invoice.invoice_pdf, "_blank");
      } else {
        toast.error(
          "Invoice PDF is not available yet. Please try again later.",
        );
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "unknown error";
      toast.error(`Failed to fetch the selected invoice: ${msg}`);
    }
  };

  const fetchReceipt = async (invoiceId: string) => {
    if (!slug) return;

    try {
      const receipt = await getInvoiceReceipt({ invoiceId, slug });
      if (receipt?.receipt_pdf) window.open(receipt.receipt_pdf, "_blank");
    } catch (error: any) {
      toast.error(`Failed to fetch receipt: ${error.message}`);
    }
  };

  if (selectedOrganization && isPartnerBilledOrganization) {
    return (
      <PartnerManagedResource
        managedBy={selectedOrganization?.managed_by}
        resource="Invoices"
        cta={getPartnerManagedResourceCta(selectedOrganization)}
      />
    );
  }

  // Handle loading state faded text for table headers
  const tableHeadClassName =
    isLoading || invoices.length === 0 ? "text-foreground-muted" : undefined;

  return (
    <Card ref={ref}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={cn(tableHeadClassName)}>Invoice</TableHead>
            <TableHead className={cn(tableHeadClassName, "text-right")}>
              Amount
            </TableHead>
            <TableHead className={cn(tableHeadClassName)}>
              Payment method
            </TableHead>
            <TableHead className={cn(tableHeadClassName)}>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            new Array(6).fill(0).map((_, idx) => (
              <TableRow key={`loading-${idx}`}>
                <TableCell colSpan={5}>
                  <ShimmeringLoader />
                </TableCell>
              </TableRow>
            ))
          ) : isError ? (
            <TableRow className="rounded-b">
              <TableCell
                colSpan={5}
                className="p-0! rounded-b! overflow-hidden"
              >
                <AlertError
                  className="border-0 rounded-none"
                  error={error}
                  subject="Failed to retrieve invoices"
                />
              </TableCell>
            </TableRow>
          ) : invoices.length === 0 ? (
            <TableRow className="[&>td]:hover:bg-inherit">
              <TableCell colSpan={5} className="py-6">
                <p className="text-foreground-lighter">
                  No invoices for this organization yet
                </p>
              </TableCell>
            </TableRow>
          ) : (
            <>
              {invoices.map((x) => {
                const amounts = getInvoiceAmounts(x);
                const paymentParts = getInvoicePaymentParts(x);

                return (
                  <TableRow key={x.id}>
                    <TableCell>
                      <p>{dayjs(x.period_end * 1000).format("MMM DD, YYYY")}</p>
                      <p className="font-mono text-foreground-light">
                        {x.number}
                      </p>
                    </TableCell>
                    <TableCell translate="no">
                      <InvoiceAmountCell amounts={amounts} />
                    </TableCell>
                    <TableCell>
                      <InvoicePaymentMethod parts={paymentParts} />
                    </TableCell>
                    <TableCell>
                      <InvoiceStatusBadge
                        status={x.status as InvoiceStatus}
                        paymentAttempted={x.payment_attempted}
                        paymentProcessing={x.payment_is_processing}
                        amountDueCents={x.amount_due}
                        amountRefundedCents={x.amount_refunded_cents}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {x.amount_due > 0 &&
                          !x.payment_is_processing &&
                          [
                            InvoiceStatus.UNCOLLECTIBLE,
                            InvoiceStatus.OPEN,
                            InvoiceStatus.ISSUED,
                          ].includes(x.status as InvoiceStatus) && (
                            <InvoicePayButton slug={slug} invoiceId={x.id} />
                          )}

                        <ButtonTooltip
                          variant="outline"
                          className="w-7"
                          icon={<ScrollTextIcon size={16} strokeWidth={1.5} />}
                          aria-label={`Download invoice PDF for ${x.number}`}
                          onClick={() => fetchInvoice(x.id)}
                          tooltip={{
                            content: {
                              side: "bottom",
                              text: "Download invoice",
                            },
                          }}
                        />

                        {x.status === InvoiceStatus.PAID &&
                          x.amount_due > 0 && (
                            <ButtonTooltip
                              variant="outline"
                              className="w-7"
                              icon={<ReceiptIcon size={16} strokeWidth={1.5} />}
                              aria-label={`Download receipt for ${x.number}`}
                              onClick={() => fetchReceipt(x.id)}
                              tooltip={{
                                content: {
                                  side: "bottom",
                                  text: "Download receipt",
                                },
                              }}
                            />
                          )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </>
          )}
        </TableBody>
      </Table>
      {invoices.length > 0 && (
        <CardFooter className="border-t p-4 flex items-center justify-between">
          <p className="text-foreground-muted text-sm">
            {isErrorCount
              ? "Failed to retrieve total number of invoices"
              : typeof count === "number"
                ? `Showing ${offset + 1} to ${offset + invoices.length} out of ${count} invoices`
                : `Showing ${offset + 1} to ${offset + invoices.length} invoices`}
          </p>
          <div className="flex items-center gap-x-2" aria-label="Pagination">
            <Button
              icon={<ChevronLeftIcon />}
              aria-label="Previous page"
              size="tiny"
              disabled={page === 1}
              onClick={async () => setPage(page - 1)}
            />
            <Button
              icon={<ChevronRightIcon />}
              aria-label="Next page"
              size="tiny"
              disabled={page * PAGE_LIMIT >= (count ?? 0)}
              onClick={async () => setPage(page + 1)}
            />
          </div>
        </CardFooter>
      )}
    </Card>
  );
};
