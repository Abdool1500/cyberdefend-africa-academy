"use client";

import { useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SupportMessage, SupportTicket } from "@/types/database";

const STATUS_STYLES: Record<SupportTicket["status"], string> = {
  open: "bg-cyan-500/10 text-cyan-300",
  in_progress: "bg-amber-500/10 text-amber-300",
  resolved: "bg-emerald-500/10 text-emerald-300",
  closed: "bg-white/10 text-muted-foreground",
};

export function TicketThreadDialog({
  userId,
  ticket,
  trigger,
}: {
  userId: string;
  ticket: SupportTicket;
  trigger: React.ReactNode;
}) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  async function loadMessages() {
    setLoading(true);
    const { data } = await supabase
      .from("support_messages")
      .select("id, ticket_id, sender_id, message, created_at")
      .eq("ticket_id", ticket.id)
      .order("created_at", { ascending: true });
    setMessages(data ?? []);
    setLoading(false);
  }

  async function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) await loadMessages();
  }

  async function handleReply() {
    if (!reply.trim()) return;
    setSending(true);
    const { error } = await supabase
      .from("support_messages")
      .insert({ ticket_id: ticket.id, sender_id: userId, message: reply.trim() });
    setSending(false);
    if (!error) {
      setReply("");
      await loadMessages();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="glass-strong border-white/10 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 pr-6">
            <span>{ticket.subject}</span>
            <Badge className={STATUS_STYLES[ticket.status]}>{ticket.status.replace("_", " ")}</Badge>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
          </div>
        ) : (
          <ScrollArea className="h-64 pr-4">
            <div className="flex flex-col gap-3">
              <div className="rounded-lg bg-white/5 p-3 text-sm">{ticket.description}</div>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex flex-col gap-1 rounded-lg p-3 text-sm ${
                    message.sender_id === userId ? "ml-8 bg-cyan-500/10" : "mr-8 bg-white/5"
                  }`}
                >
                  <p>{message.message}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {new Date(message.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
              ))}
              {messages.length === 0 && (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquare className="h-3.5 w-3.5" /> No replies yet.
                </p>
              )}
            </div>
          </ScrollArea>
        )}

        <div className="flex gap-2">
          <input
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Type a reply..."
            aria-label="Type a reply"
            className="flex-1 rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          />
          <Button
            size="icon"
            disabled={sending}
            aria-label="Send reply"
            onClick={handleReply}
            className="bg-cyan-500 text-slate-950 hover:bg-cyan-400"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
