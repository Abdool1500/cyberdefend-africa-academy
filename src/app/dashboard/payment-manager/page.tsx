import { CreditCard, Download, Receipt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PayInvoiceDialog } from "@/components/dashboard/pay-invoice-dialog";
import type { InvoiceStatus, PaymentStatus } from "@/types/database";

const INVOICE_STATUS_STYLES: Record<InvoiceStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300",
  paid: "bg-emerald-500/10 text-emerald-300",
  overdue: "bg-red-500/10 text-red-300",
  cancelled: "bg-white/10 text-muted-foreground",
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300",
  succeeded: "bg-emerald-500/10 text-emerald-300",
  failed: "bg-red-500/10 text-red-300",
  refunded: "bg-white/10 text-muted-foreground",
};

const PROVIDER_LABEL: Record<string, string> = {
  stripe: "Stripe",
  paystack: "Paystack",
  flutterwave: "Flutterwave",
};

export default async function PaymentManagerPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: invoices } = await supabase
    .from("invoices")
    .select("id, amount, currency, description, status, due_date, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const invoiceIds = (invoices ?? []).map((i) => i.id);
  const { data: payments } =
    invoiceIds.length > 0
      ? await supabase
          .from("payments")
          .select("id, invoice_id, provider, provider_reference, amount, status, paid_at, created_at")
          .in("invoice_id", invoiceIds)
          .order("created_at", { ascending: false })
      : { data: [] };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Payment Manager</h1>
          <p className="text-sm text-muted-foreground">Invoices, receipts, and payment history.</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-sm font-semibold text-muted-foreground uppercase">Invoices</h2>
        {(invoices ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            You don&apos;t have any invoices yet.
          </p>
        ) : (
          invoices!.map((invoice) => (
            <div key={invoice.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <p className="text-sm font-medium">{invoice.description ?? "Tuition Invoice"}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>
                    {invoice.currency} {Number(invoice.amount).toFixed(2)}
                  </span>
                  {invoice.due_date && (
                    <span>
                      Due {new Date(invoice.due_date).toLocaleDateString(undefined, { dateStyle: "medium" })}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={INVOICE_STATUS_STYLES[invoice.status]}>{invoice.status}</Badge>
                {invoice.status === "pending" || invoice.status === "overdue" ? (
                  <PayInvoiceDialog amount={Number(invoice.amount)} currency={invoice.currency} />
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-sm font-semibold text-muted-foreground uppercase">Payment History</h2>
        {(payments ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">No payments recorded yet.</p>
        ) : (
          payments!.map((payment) => (
            <div key={payment.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <Receipt className="h-5 w-5 text-cyan-400" />
                <div>
                  <p className="text-sm font-medium">
                    {PROVIDER_LABEL[payment.provider] ?? payment.provider} &middot; {payment.provider_reference ?? "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {payment.paid_at
                      ? new Date(payment.paid_at).toLocaleDateString(undefined, { dateStyle: "medium" })
                      : "Not yet paid"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={PAYMENT_STATUS_STYLES[payment.status]}>{payment.status}</Badge>
                {payment.status === "succeeded" && (
                  <Button asChild size="sm" variant="outline" className="border-white/15">
                    <a href={`/dashboard/payment-manager/receipt/${payment.id}/pdf`} download>
                      <Download className="h-4 w-4" /> Receipt
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
