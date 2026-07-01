import { CreditCard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { CreateInvoiceDialog } from "@/components/admin/create-invoice-dialog";
import { RecordPaymentDialog } from "@/components/admin/record-payment-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const INVOICE_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-300",
  paid: "bg-emerald-500/10 text-emerald-300",
  overdue: "bg-red-500/10 text-red-300",
  cancelled: "bg-white/10 text-muted-foreground",
};

export default async function PaymentsPage() {
  const supabase = await createClient();

  const [{ data: invoices }, { data: students }] = await Promise.all([
    supabase
      .from("invoices")
      .select("id, user_id, amount, currency, description, status, due_date, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name").eq("role", "student").order("full_name"),
  ]);

  const userIds = [...new Set((invoices ?? []).map((i) => i.user_id))];
  const { data: profiles } =
    userIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] };
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold">Payments</h1>
            <p className="text-sm text-muted-foreground">Invoices and payment history across all students.</p>
          </div>
        </div>
        <CreateInvoiceDialog students={(students ?? []).map((s) => ({ id: s.id, fullName: s.full_name }))} />
      </div>

      <div className="glass rounded-2xl p-6">
        {(invoices ?? []).length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No invoices yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead>Student</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices!.map((invoice) => (
                <TableRow key={invoice.id} className="border-white/5">
                  <TableCell className="font-medium">{nameById.get(invoice.user_id) ?? "Unknown"}</TableCell>
                  <TableCell className="text-muted-foreground">{invoice.description ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {invoice.currency} {Number(invoice.amount).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {invoice.due_date
                      ? new Date(invoice.due_date).toLocaleDateString(undefined, { dateStyle: "medium" })
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge className={INVOICE_STATUS_STYLES[invoice.status]}>{invoice.status}</Badge>
                  </TableCell>
                  <TableCell>
                    {(invoice.status === "pending" || invoice.status === "overdue") && (
                      <RecordPaymentDialog invoiceId={invoice.id} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
