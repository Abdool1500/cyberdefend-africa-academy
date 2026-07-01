"use client";

import { useActionState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { verifyTwoFactorCode } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export function TwoFactorForm({ factorId }: { factorId: string | null }) {
  const [state, formAction, pending] = useActionState(verifyTwoFactorCode, undefined);

  return (
    <form action={formAction} className="flex flex-col items-center gap-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
        <KeyRound className="h-7 w-7" />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Enter the 6-digit code from your authenticator app to finish signing in.
      </p>

      {state?.error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <input type="hidden" name="factorId" value={factorId ?? ""} />
      <InputOTP maxLength={6} name="code" autoFocus disabled={!factorId}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>

      <Button
        type="submit"
        disabled={pending || !factorId}
        className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
          </>
        ) : (
          "Verify & Continue"
        )}
      </Button>
    </form>
  );
}
