import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create Account | CyberDefend Africa Academy" };

export default function RegisterPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="font-heading text-2xl font-bold">Create Your Account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start your cybersecurity training journey today
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
