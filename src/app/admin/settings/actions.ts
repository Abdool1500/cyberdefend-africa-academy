"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { generalSettingsSchema } from "@/lib/validations/site-settings";

export type ActionResult = { error: string } | { success: true };

export async function updateGeneralSettings(formData: FormData): Promise<ActionResult> {
  const parsed = generalSettingsSchema.safeParse({
    siteName: formData.get("siteName"),
    tagline: formData.get("tagline") || undefined,
    contactEmail: formData.get("contactEmail") || "",
    contactPhone: formData.get("contactPhone") || undefined,
    twitterUrl: formData.get("twitterUrl") || undefined,
    linkedinUrl: formData.get("linkedinUrl") || undefined,
    instagramUrl: formData.get("instagramUrl") || undefined,
    facebookUrl: formData.get("facebookUrl") || undefined,
    maintenanceMode: formData.get("maintenanceMode") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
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
    .upsert({ key: "general", value: parsed.data, updated_at: new Date().toISOString() });
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(supabase, user.id, "Updated website settings", { targetTable: "site_settings" });

  revalidatePath("/admin/settings");
  return { success: true };
}
