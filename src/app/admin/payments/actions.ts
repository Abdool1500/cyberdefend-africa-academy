"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import type { PaymentProvider } from "@/types/database";

export type ActionResult = { error: string } | { success: true };

export async function createInvoice(formData: FormData): Promise<ActionResult> {
  const studentId = formData.get("studentId");
  const amount = Number(formData.get("amount"));
  const currency = (formData.get("currency") as string) || "USD";
  const description = (formData.get("description") as string) || null;
  const dueDate = (formData.get("dueDate") as string) || null;

  if (typeof studentId !== "string" || !studentId || !Number.isFinite(amount) || amount <= 0) {
    return { error: "Please provide a valid student and amount." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase.from("invoices").insert({
    user_id: studentId,
    amount,
    currency,
    description,
    due_date: dueDate || null,
  });
  if (error) {
    return { error: error.message };
  }

  const { data: student } = await supabase.from("profiles").select("full_name").eq("id", studentId).single();
  await logAdminAction(supabase, user.id, `Created invoice of ${currency} ${amount} for ${student?.full_name ?? "a student"}`, {
    targetTable: "invoices",
  });

  revalidatePath("/admin/payments");
  return { success: true };
}

export async function recordPayment(
  invoiceId: string,
  provider: PaymentProvider,
  providerReference: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { data: invoice } = await supabase.from("invoices").select("amount").eq("id", invoiceId).single();
  if (!invoice) {
    return { error: "Invoice not found." };
  }

  const { error: paymentError } = await supabase.from("payments").insert({
    invoice_id: invoiceId,
    provider,
    provider_reference: providerReference || null,
    amount: invoice.amount,
    status: "succeeded",
    paid_at: new Date().toISOString(),
  });
  if (paymentError) {
    return { error: paymentError.message };
  }

  const { error: invoiceError } = await supabase.from("invoices").update({ status: "paid" }).eq("id", invoiceId);
  if (invoiceError) {
    return { error: invoiceError.message };
  }

  await logAdminAction(supabase, user.id, `Recorded a ${provider} payment for invoice ${invoiceId.slice(0, 8)}`, {
    targetTable: "invoices",
    targetId: invoiceId,
  });

  revalidatePath("/admin/payments");
  return { success: true };
}
