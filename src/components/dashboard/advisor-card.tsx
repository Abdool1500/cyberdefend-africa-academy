"use client";

import { useState } from "react";
import { Clock, Mail, MessageCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function AdvisorCard({
  fullName,
  email,
  professionalTitle,
  avatarUrl,
  bio,
  officeHours,
}: {
  fullName: string;
  email: string | null;
  professionalTitle: string | null;
  avatarUrl: string | null;
  bio: string | null;
  officeHours: string | null;
}) {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Avatar className="h-14 w-14 border-2 border-cyan-400/30">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={fullName} />}
          <AvatarFallback className="bg-gradient-to-br from-cyan-500/30 to-blue-600/30 text-cyan-200">
            {initials(fullName)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-heading text-base font-semibold">{fullName}</p>
          {professionalTitle && <p className="text-xs text-cyan-400">{professionalTitle}</p>}
          {bio && <p className="mt-1 text-sm text-muted-foreground">{bio}</p>}
          {officeHours && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> Office Hours: {officeHours}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {email && (
          <Button asChild size="sm" variant="outline" className="border-white/15">
            <a href={`mailto:${email}`}>
              <Mail className="h-4 w-4" /> Email
            </a>
          </Button>
        )}
        <Button size="sm" variant="outline" className="border-white/15" onClick={() => setChatOpen(true)}>
          <MessageCircle className="h-4 w-4" /> Chat
        </Button>
      </div>

      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="glass-strong border-white/10 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Live Chat Coming Soon</DialogTitle>
            <DialogDescription>
              Direct messaging with your advisor isn&apos;t available yet — email them in the meantime, or
              request a meeting below.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
