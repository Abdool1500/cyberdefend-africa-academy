import { ShieldHalf } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 group", className)}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 glow-cyan">
        <ShieldHalf className="h-5 w-5 text-slate-950" strokeWidth={2.5} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-sm font-bold tracking-tight text-foreground sm:text-base">
          CyberDefend
        </span>
        <span className="text-[10px] font-medium tracking-[0.2em] text-cyan-400 uppercase sm:text-xs">
          Africa Academy
        </span>
      </span>
    </Link>
  );
}
