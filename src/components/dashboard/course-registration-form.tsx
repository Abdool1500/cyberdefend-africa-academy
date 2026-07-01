"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export type AvailableOffering = {
  id: string;
  semester: string;
  credits: number;
  courseTitle: string;
};

export function CourseRegistrationForm({
  userId,
  offerings,
  registeredOfferingIds,
}: {
  userId: string;
  offerings: AvailableOffering[];
  registeredOfferingIds: string[];
}) {
  const supabase = createClient();
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, startTransition] = useTransition();

  async function register(offeringId: string) {
    setError(null);
    setPendingId(offeringId);
    const { error: insertError } = await supabase
      .from("enrollments")
      .insert({ user_id: userId, offering_id: offeringId });
    setPendingId(null);
    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "You're already registered for this course."
          : insertError.message,
      );
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {offerings.length === 0 ? (
        <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
          No course offerings are open for registration right now.
        </p>
      ) : (
        offerings.map((offering) => {
          const isRegistered = registeredOfferingIds.includes(offering.id);
          return (
            <div key={offering.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <p className="text-sm font-medium">{offering.courseTitle}</p>
                <p className="text-xs text-muted-foreground">
                  {offering.semester} &middot; {offering.credits} credits
                </p>
              </div>
              <Button
                size="sm"
                disabled={isRegistered || pendingId === offering.id || isRefreshing}
                onClick={() => register(offering.id)}
                className={
                  isRegistered
                    ? "bg-white/5 text-muted-foreground"
                    : "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
                }
              >
                {pendingId === offering.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isRegistered ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Registered
                  </>
                ) : (
                  "Register"
                )}
              </Button>
            </div>
          );
        })
      )}
    </div>
  );
}
