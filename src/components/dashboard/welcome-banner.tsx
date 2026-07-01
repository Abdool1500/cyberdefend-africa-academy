import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck } from "lucide-react";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function WelcomeBanner({
  fullName,
  professionalTitle,
  avatarUrl,
}: {
  fullName: string;
  professionalTitle: string | null;
  avatarUrl: string | null;
}) {
  return (
    <div className="glass-strong flex flex-col items-start gap-5 rounded-2xl border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 border-2 border-cyan-400/40 glow-cyan">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={fullName} />}
          <AvatarFallback className="bg-gradient-to-br from-cyan-500/30 to-blue-600/30 text-lg text-cyan-200">
            {initials(fullName)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            Welcome, <span className="text-gradient-cyber">{fullName}</span>
          </h1>
          {professionalTitle && (
            <Badge className="mt-2 gap-1.5 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/10">
              <ShieldCheck className="h-3.5 w-3.5" />
              {professionalTitle}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
