import { Download, FileText, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ComplianceCategory } from "@/types/database";

const CATEGORIES: { value: ComplianceCategory; label: string }[] = [
  { value: "policy", label: "Policies" },
  { value: "student_agreement", label: "Student Agreement" },
  { value: "academic_regulation", label: "Academic Regulations" },
  { value: "cyber_ethics", label: "Cyber Ethics" },
];

export default async function CompliancePage() {
  const supabase = await createClient();
  const { data: documents } = await supabase
    .from("compliance_documents")
    .select("id, title, category, file_url, version, published_at")
    .order("published_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Compliance</h1>
          <p className="text-sm text-muted-foreground">
            Institutional policies, agreements, and regulations you&apos;re expected to follow.
          </p>
        </div>
      </div>

      <Tabs defaultValue="policy">
        <TabsList className="flex-wrap">
          {CATEGORIES.map((cat) => (
            <TabsTrigger key={cat.value} value={cat.value}>
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {CATEGORIES.map((cat) => {
          const docs = (documents ?? []).filter((d) => d.category === cat.value);
          return (
            <TabsContent key={cat.value} value={cat.value} className="flex flex-col gap-3">
              {docs.length === 0 ? (
                <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
                  No documents published in this category yet.
                </p>
              ) : (
                docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="glass flex items-center justify-between gap-4 rounded-2xl p-5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-cyan-400">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{doc.title}</p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          {doc.version && <Badge variant="secondary">v{doc.version}</Badge>}
                          <span>
                            Published{" "}
                            {new Date(doc.published_at).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline" className="border-white/15 shrink-0">
                      <a href={doc.file_url} target="_blank" rel="noreferrer noopener" download>
                        <Download className="h-4 w-4" /> Download
                      </a>
                    </Button>
                  </div>
                ))
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
