import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Records an admin action to `audit_logs`. The `audit_logs_admin_only`
 * policy already permits an authenticated administrator's own session to
 * insert here (unlike `profiles.role`, this doesn't need the service role).
 * Best-effort: a logging failure should never block the action that
 * triggered it.
 */
export async function logAdminAction(
  supabase: SupabaseServerClient,
  actorId: string,
  action: string,
  options?: { targetTable?: string; targetId?: string; metadata?: Record<string, unknown> },
) {
  try {
    await supabase.from("audit_logs").insert({
      actor_id: actorId,
      action,
      target_table: options?.targetTable ?? null,
      target_id: options?.targetId ?? null,
      metadata: options?.metadata ?? null,
    });
  } catch {
    // Never let logging failures break the admin action that triggered them.
  }
}
