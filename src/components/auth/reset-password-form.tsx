"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { resetPassword } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/shared/password-strength";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(resetPassword, undefined);
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state?.error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">New Password</Label>
        <PasswordInput
          id="password"
          name="password"
          placeholder="••••••••"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordStrength password={password} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">Confirm New Password</Label>
        <PasswordInput id="confirmPassword" name="confirmPassword" placeholder="••••••••" required />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="mt-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Updating password...
          </>
        ) : (
          "Update Password"
        )}
      </Button>
    </form>
  );
}
