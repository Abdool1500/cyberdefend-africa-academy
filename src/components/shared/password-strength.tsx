"use client";

import { cn } from "@/lib/utils";

function scorePassword(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

const LABELS = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
const COLORS = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-cyan-400", "bg-emerald-400"];

export function PasswordStrength({ password }: { password: string }) {
  const score = scorePassword(password);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-white/10 transition-colors",
              i < score && COLORS[score],
            )}
          />
        ))}
      </div>
      {password && <p className="text-xs text-muted-foreground">{LABELS[score]}</p>}
    </div>
  );
}
