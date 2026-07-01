import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { ReceiptDocument } from "@/components/pdf/receipt-document";

const PROVIDER_LABEL: Record<string, string> = {
  stripe: "Stripe",
  paystack: "Paystack",
  flutterwave: "Flutterwave",
};

export async function GET(request: Request, { params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // RLS (payments_select_own_or_admin) already scopes this to the caller's
  // own payments — a mismatched paymentId simply returns no row, which is
  // the IDOR protection here rather than an explicit ownership check.
  const { data: payment } = await supabase
    .from("payments")
    .select("id, invoice_id, provider, provider_reference, amount, status, paid_at")
    .eq("id", paymentId)
    .single();

  if (!payment || payment.status !== "succeeded" || !payment.paid_at) {
    return new NextResponse("Receipt not found.", { status: 404 });
  }

  const { data: invoice } = await supabase
    .from("invoices")
    .select("description, currency")
    .eq("id", payment.invoice_id)
    .single();

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();

  const buffer = await renderToBuffer(
    <ReceiptDocument
      data={{
        receiptNumber: payment.id.slice(0, 8).toUpperCase(),
        studentName: profile?.full_name ?? "Student",
        description: invoice?.description ?? "Tuition Payment",
        provider: PROVIDER_LABEL[payment.provider] ?? payment.provider,
        providerReference: payment.provider_reference,
        amount: Number(payment.amount),
        currency: invoice?.currency ?? "USD",
        paidAt: new Date(payment.paid_at).toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      }}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="receipt-${payment.id.slice(0, 8)}.pdf"`,
    },
  });
}
