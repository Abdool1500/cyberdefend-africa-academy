"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const interval = window.setInterval(callback, 1000);
  return () => window.clearInterval(interval);
}

function getRemaining(scheduledAt: string) {
  return new Date(scheduledAt).getTime() - Date.now();
}

function getServerSnapshot() {
  return null;
}

function formatRemaining(ms: number) {
  if (ms <= 0) return "Live now";
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

export function WebinarCountdown({ scheduledAt }: { scheduledAt: string }) {
  // useSyncExternalStore (not useState+useEffect) because the snapshot read
  // is inherently impure (Date.now()) — this hook is specifically designed
  // for subscribing to external mutable state like a clock tick.
  const remaining = useSyncExternalStore(subscribe, () => getRemaining(scheduledAt), getServerSnapshot);

  if (remaining === null) {
    // Avoids a hydration mismatch: the exact countdown value depends on the
    // client's clock at mount time, so render nothing until then.
    return null;
  }

  return (
    <span className={remaining <= 0 ? "text-emerald-400" : "text-cyan-400"}>{formatRemaining(remaining)}</span>
  );
}
