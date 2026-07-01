import { LifeBuoy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { NewTicketDialog } from "@/components/dashboard/new-ticket-dialog";
import { TicketThreadDialog } from "@/components/dashboard/ticket-thread-dialog";
import { LiveChatCard } from "@/components/dashboard/live-chat-card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const STATUS_STYLES: Record<string, string> = {
  open: "bg-cyan-500/10 text-cyan-300",
  in_progress: "bg-amber-500/10 text-amber-300",
  resolved: "bg-emerald-500/10 text-emerald-300",
  closed: "bg-white/10 text-muted-foreground",
};

const FAQS = [
  {
    question: "How do I register for a course?",
    answer: "Go to Course Registration in the sidebar, find an open offering, and click Register.",
  },
  {
    question: "How do I access my virtual labs?",
    answer: "Open Lab Assignment and click \"Access VM\" on any published lab for your course.",
  },
  {
    question: "How do I request a leave of absence?",
    answer: "Use the Leave of Absence page to submit your dates, reason, and any supporting documents.",
  },
  {
    question: "Who do I contact if I'm having technical issues?",
    answer: "Open a support ticket here with the Technical category, or reach out to your training advisor.",
  },
];

export default async function SupportCenterPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("id, user_id, subject, description, category, priority, status, created_at, updated_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <LifeBuoy className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold">Support Center</h1>
            <p className="text-sm text-muted-foreground">Tickets, live chat, and answers to common questions.</p>
          </div>
        </div>
        <NewTicketDialog userId={user!.id} />
      </div>

      <LiveChatCard />

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-sm font-semibold text-muted-foreground uppercase">Your Tickets</h2>
        {(tickets ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            You haven&apos;t opened any support tickets.
          </p>
        ) : (
          tickets!.map((ticket) => (
            <TicketThreadDialog
              key={ticket.id}
              userId={user!.id}
              ticket={ticket}
              trigger={
                <button className="glass flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left transition-colors hover:border-cyan-400/30">
                  <div>
                    <p className="text-sm font-medium">{ticket.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {ticket.category} &middot;{" "}
                      {new Date(ticket.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                    </p>
                  </div>
                  <Badge className={STATUS_STYLES[ticket.status]}>{ticket.status.replace("_", " ")}</Badge>
                </button>
              }
            />
          ))
        )}
      </div>

      <div className="glass flex flex-col gap-2 rounded-2xl p-6">
        <h2 className="font-heading text-sm font-semibold text-muted-foreground uppercase">
          Knowledge Base &amp; FAQs
        </h2>
        <Accordion type="single" collapsible>
          {FAQS.map((faq, idx) => (
            <AccordionItem key={idx} value={`faq-${idx}`} className="border-white/10">
              <AccordionTrigger className="text-left text-sm hover:text-cyan-400">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
