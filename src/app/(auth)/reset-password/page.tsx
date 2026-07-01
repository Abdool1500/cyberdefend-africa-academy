import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Set New Password | CyberDefend Africa Academy" };

export default function ResetPasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="font-heading text-2xl font-bold">Set a New Password</h1>
        <p className="mt-1 text-sm text-muted-foreground">Choose a strong password for your account</p>
      </div>
      <ResetPasswordForm />
    </div>
  );
}
