import type { LucideIcon } from "lucide-react";
import { Construction } from "lucide-react";

export function ComingSoon({
  title,
  icon: Icon,
  description,
}: {
  title: string;
  icon?: LucideIcon;
  description?: string;
}) {
  const DisplayIcon = Icon ?? Construction;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 p-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
        <DisplayIcon className="h-7 w-7" />
      </div>
      <div>
        <h2 className="font-heading text-lg font-semibold">{title}</h2>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {description ?? "This section is being built out and will be available soon."}
        </p>
      </div>
    </div>
  );
}
