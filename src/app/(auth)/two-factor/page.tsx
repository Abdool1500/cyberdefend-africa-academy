import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { TwoFactorForm } from "@/components/auth/two-factor-form";

export const metadata: Metadata = { title: "Two-Factor Verification | CyberDefend Africa Academy" };

export default async function TwoFactorPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.mfa.listFactors();
  const factorId = data?.totp?.find((f) => f.status === "verified")?.id ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="font-heading text-2xl font-bold">Two-Factor Verification</h1>
      </div>
      {factorId ? (
        <TwoFactorForm factorId={factorId} />
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          No authenticator is enrolled on this account yet. Set one up from Security Logs in your
          dashboard once you&apos;re signed in.
        </p>
      )}
    </div>
  );
}
