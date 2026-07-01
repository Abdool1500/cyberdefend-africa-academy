"use client";

import { useState } from "react";
import { Loader2, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type WaitlistDialogProps = {
  children: React.ReactNode;
  className?: string;
};

export function WaitlistDialog({ children, className }: WaitlistDialogProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    // Placeholder client-side confirmation until the Google Form embed below goes live.
    window.setTimeout(() => setStatus("success"), 900);
  }

  return (
    <Dialog onOpenChange={(open) => !open && setStatus("idle")}>
      <DialogTrigger asChild className={className}>
        {children}
      </DialogTrigger>
      <DialogContent className="glass-strong border-white/10 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Join the Waitlist</DialogTitle>
          <DialogDescription>
            Reserve your spot for the next CyberDefend Africa Academy cohort. We&apos;ll email you the moment
            enrollment opens.
          </DialogDescription>
        </DialogHeader>

        {/*
          GOOGLE FORM WAITLIST EMBED HERE
          Replace the form below with an iframe once the Google Form is ready, e.g.:
          <iframe src="https://docs.google.com/forms/d/e/FORM_ID/viewform?embedded=true" width="100%" height="600">
            Loading…
          </iframe>
        */}
        {status === "success" ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <PartyPopper className="h-10 w-10 text-cyan-400" />
            <p className="font-medium">You&apos;re on the list!</p>
            <p className="text-sm text-muted-foreground">
              Thanks for joining — keep an eye on your inbox for updates.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="waitlist-name">Full Name</Label>
              <Input id="waitlist-name" name="name" placeholder="Ada Lovelace" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="waitlist-email">Email Address</Label>
              <Input id="waitlist-email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <Button
              type="submit"
              disabled={status === "submitting"}
              className={cn(
                "mt-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90",
              )}
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                </>
              ) : (
                "Join Waitlist"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
