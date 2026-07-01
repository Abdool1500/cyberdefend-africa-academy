import { KeyRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/dashboard/change-password-form";

export default function ChangePasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <KeyRound className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Change Password</h1>
          <p className="text-sm text-muted-foreground">Update your password. You&apos;ll stay signed in.</p>
        </div>
      </div>

      <div className="max-w-md">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
