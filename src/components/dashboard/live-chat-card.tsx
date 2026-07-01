"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function LiveChatCard() {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-cyan-400">
          <MessageCircle className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-medium">Live Chat</p>
          <p className="text-xs text-muted-foreground">Chat with support in real time.</p>
        </div>
      </div>
      <Button size="sm" variant="outline" className="border-white/15" onClick={() => setOpen(true)}>
        Start Chat
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-strong border-white/10 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Live Chat Coming Soon</DialogTitle>
            <DialogDescription>
              Real-time chat support isn&apos;t available yet — please open a support ticket in the meantime and
              we&apos;ll respond as soon as possible.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
