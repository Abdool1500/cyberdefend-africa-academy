"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

const PROVIDERS = [
  { id: "stripe", label: "Pay with Stripe" },
  { id: "paystack", label: "Pay with Paystack" },
  { id: "flutterwave", label: "Pay with Flutterwave" },
] as const;

export function PayInvoiceDialog({ amount, currency }: { amount: number; currency: string }) {
  const [open, setOpen] = useState(false);
  const [redirecting, setRedirecting] = useState<string | null>(null);

  function handleSelectProvider(providerId: string) {
    setRedirecting(providerId);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setRedirecting(null);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90">
          <CreditCard className="h-4 w-4" /> Pay Now
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-strong border-white/10 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            Pay {currency} {amount.toFixed(2)}
          </DialogTitle>
          <DialogDescription>Choose a payment provider to continue.</DialogDescription>
        </DialogHeader>

        {redirecting ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
            <p className="text-sm text-muted-foreground">
              Redirecting to {PROVIDERS.find((p) => p.id === redirecting)?.label.replace("Pay with ", "")}
              &hellip;
            </p>
            <p className="text-xs text-muted-foreground">
              Payment integration is a placeholder — no live gateway is connected yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {PROVIDERS.map((provider) => (
              <Button
                key={provider.id}
                variant="outline"
                className="justify-start border-white/15"
                onClick={() => handleSelectProvider(provider.id)}
              >
                {provider.label}
              </Button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
