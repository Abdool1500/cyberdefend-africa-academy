"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveFaqs } from "@/app/admin/cms/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Faq } from "@/lib/validations/site-settings";

function newFaq(): Faq {
  return { id: crypto.randomUUID(), question: "", answer: "" };
}

export function FaqsEditor({ initialItems }: { initialItems: Faq[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Faq[]>(initialItems.length > 0 ? initialItems : [newFaq()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function update(id: string, field: keyof Faq, value: string) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSave() {
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    const result = await saveFaqs(items);
    setSubmitting(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setSuccess(true);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-cyan-400/30 bg-cyan-500/10 text-cyan-200">
          <AlertDescription>FAQs saved.</AlertDescription>
        </Alert>
      )}

      {items.map((item, index) => (
        <div key={item.id} className="glass flex flex-col gap-3 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">FAQ {index + 1}</p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove FAQ ${index + 1}`}
              onClick={() => remove(item.id)}
            >
              <Trash2 className="h-4 w-4 text-red-400" />
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Question</Label>
            <Input value={item.question} onChange={(e) => update(item.id, "question", e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Answer</Label>
            <Textarea rows={3} value={item.answer} onChange={(e) => update(item.id, "answer", e.target.value)} />
          </div>
        </div>
      ))}

      <div className="flex items-center gap-3">
        <Button type="button" variant="outline" onClick={() => setItems((prev) => [...prev, newFaq()])}>
          <Plus className="h-4 w-4" /> Add FAQ
        </Button>
        <Button
          type="button"
          disabled={submitting}
          onClick={handleSave}
          className="bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save FAQs
        </Button>
      </div>
    </div>
  );
}
