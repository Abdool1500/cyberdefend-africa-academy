import { headers } from "next/headers";
import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/** Best-effort UA parsing for display purposes only — not used for any security decision. */
export function parseUserAgent(ua: string) {
  let browser = "Unknown Browser";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/chrome|crios/i.test(ua) && !/chromium/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = "Safari";

  let device = "Desktop";
  if (/tablet|ipad/i.test(ua)) device = "Tablet";
  else if (/mobile|android|iphone/i.test(ua)) device = "Mobile";

  return { browser, device };
}

/**
 * Records a security event (login, password change, etc.) for the currently
 * authenticated user. Best-effort: a logging failure should never block the
 * auth flow that triggered it, so callers should not await-fail on this.
 *
 * Suspicious-login heuristic: flags a login as suspicious if its IP address
 * doesn't match any of the user's last 5 recorded logins. Simple, not
 * foolproof (shared/rotating IPs will false-positive), but genuinely
 * computed rather than decorative.
 */
export async function logSecurityEvent(
  supabase: SupabaseServerClient,
  userId: string,
  eventType: "login" | "logout" | "password_change" | "mfa_enabled" | "mfa_disabled",
) {
  try {
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") ?? "";
    const forwardedFor = headersList.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : "unknown";
    const { device } = parseUserAgent(userAgent);

    let isSuspicious = false;
    if (eventType === "login" && ipAddress !== "unknown") {
      const { data: recentLogins } = await supabase
        .from("security_logs")
        .select("ip_address")
        .eq("user_id", userId)
        .eq("event_type", "login")
        .order("created_at", { ascending: false })
        .limit(5);
      const knownIps = new Set((recentLogins ?? []).map((l) => l.ip_address));
      isSuspicious = knownIps.size > 0 && !knownIps.has(ipAddress);
    }

    await supabase.from("security_logs").insert({
      user_id: userId,
      event_type: eventType,
      ip_address: ipAddress,
      user_agent: userAgent,
      device,
      is_suspicious: isSuspicious,
    });
  } catch {
    // Never let logging failures break the auth flow that triggered them.
  }
}
