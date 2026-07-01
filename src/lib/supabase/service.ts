import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Service-role Supabase client — bypasses Row Level Security entirely.
 *
 * Server-only, and only for operations that legitimately need to read/write
 * data the calling user's own RLS-scoped session cannot see (e.g. grading a
 * competency exam, which must read `exam_questions.correct_option` — a
 * column students can never select, even from server code running under
 * their own session). Always verify the caller's identity and authorization
 * with the normal `createClient()` server client *before* using this.
 *
 * Never import this into a Client Component or expose SUPABASE_SERVICE_ROLE_KEY
 * to the browser.
 */
export function createServiceClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
