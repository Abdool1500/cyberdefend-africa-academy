"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { faqSchema, testimonialSchema } from "@/lib/validations/site-settings";
import { z } from "zod";

export type ActionResult = { error: string } | { success: true };

export async function saveTestimonials(items: unknown): Promise<ActionResult> {
  const parsed = z.array(testimonialSchema).safeParse(items);
  if (!parsed.success) {
    return { error: "One or more testimonials are missing required fields." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "testimonials", value: parsed.data, updated_at: new Date().toISOString() });
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(supabase, user.id, "Updated testimonials content", { targetTable: "site_settings" });
  revalidatePath("/admin/cms");
  return { success: true };
}

export async function saveFaqs(items: unknown): Promise<ActionResult> {
  const parsed = z.array(faqSchema).safeParse(items);
  if (!parsed.success) {
    return { error: "One or more FAQ entries are missing required fields." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "faqs", value: parsed.data, updated_at: new Date().toISOString() });
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(supabase, user.id, "Updated FAQ content", { targetTable: "site_settings" });
  revalidatePath("/admin/cms");
  return { success: true };
}
