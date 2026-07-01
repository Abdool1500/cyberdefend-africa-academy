"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { resendVerificationEmail } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function VerifyEmailPanel({ email }: { email?: string }) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [cooldown, setCooldown] = useState(0);

  function handleResend() {
    if (!email || cooldown > 0) return;
    startTransition(async () => {
      const result = await resendVerificationEmail(email);
      if (result?.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: result?.success ?? "Verification email resent." });
        setCooldown(30);
        const interval = window.setInterval(() => {
          setCooldown((c) => {
            if (c <= 1) {
              window.clearInterval(interval);
              return 0;
            }
            return c - 1;
          });
        }, 1000);
      }
    });
  }

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
        <Mail className="h-7 w-7" />
      </div>

      <p className="text-sm text-muted-foreground">
        We&apos;ve sent a verification link to{" "}
        <span className="font-medium text-foreground">{email ?? "your email address"}</span>. Click it
        to activate your account.
      </p>

      {message && (
        <Alert
          className={
            message.type === "success"
              ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }
        >
          <AlertDescription className="flex items-center gap-2">
            {message.type === "success" && <CheckCircle2 className="h-4 w-4" />}
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      <Button
        variant="outline"
        className="w-full border-white/15"
        disabled={!email || isPending || cooldown > 0}
        onClick={handleResend}
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Resending...
          </>
        ) : cooldown > 0 ? (
          `Resend available in ${cooldown}s`
        ) : (
          "Resend Verification Email"
        )}
      </Button>

      <Link href="/login" className="text-sm text-cyan-400 hover:underline">
        Back to login
      </Link>
    </div>
  );
}
