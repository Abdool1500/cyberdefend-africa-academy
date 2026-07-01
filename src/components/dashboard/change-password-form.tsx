"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { changePassword } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/shared/password-strength";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, undefined);
  const [newPassword, setNewPassword] = useState("");

  return (
    <form action={formAction} className="glass flex flex-col gap-5 rounded-2xl p-6">
      {state?.error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      {state?.success && (
        <Alert className="border-cyan-400/30 bg-cyan-500/10 text-cyan-200">
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="oldPassword">Current Password</Label>
        <PasswordInput id="oldPassword" name="oldPassword" placeholder="••••••••" required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="newPassword">New Password</Label>
        <PasswordInput
          id="newPassword"
          name="newPassword"
          placeholder="••••••••"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <PasswordStrength password={newPassword} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">Confirm New Password</Label>
        <PasswordInput id="confirmPassword" name="confirmPassword" placeholder="••••••••" required />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Updating...
          </>
        ) : (
          "Update Password"
        )}
      </Button>
    </form>
  );
}
