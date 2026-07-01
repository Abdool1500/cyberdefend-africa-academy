import {
  BookOpen,
  Download,
  ExternalLink,
  Library,
  LayoutTemplate,
  Presentation,
  StickyNote,
  Video,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ResourceType } from "@/types/database";

const TYPES: { value: ResourceType; label: string; icon: LucideIcon }[] = [
  { value: "note", label: "Notes", icon: StickyNote },
  { value: "video", label: "Videos", icon: Video },
  { value: "book", label: "Books", icon: BookOpen },
  { value: "slide", label: "Slides", icon: Presentation },
  { value: "download", label: "Downloads", icon: Download },
  { value: "template", label: "Templates", icon: LayoutTemplate },
  { value: "tool", label: "Tools", icon: Wrench },
];

export default async function ResourcesPage() {
  const supabase = await createClient();
  const { data: resources } = await supabase
    .from("resources")
    .select("id, title, type, url, category, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Library className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Resources</h1>
          <p className="text-sm text-muted-foreground">Notes, videos, books, templates, and tools for your courses.</p>
        </div>
      </div>

      <Tabs defaultValue="note">
        <TabsList className="flex-wrap">
          {TYPES.map((type) => (
            <TabsTrigger key={type.value} value={type.value}>
              <type.icon className="h-3.5 w-3.5" /> {type.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TYPES.map((type) => {
          const items = (resources ?? []).filter((r) => r.type === type.value);
          return (
            <TabsContent key={type.value} value={type.value} className="flex flex-col gap-3">
              {items.length === 0 ? (
                <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
                  No {type.label.toLowerCase()} available yet.
                </p>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-cyan-400">
                        <type.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.title}</p>
                        {item.category && <p className="text-xs text-muted-foreground">{item.category}</p>}
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline" className="border-white/15 shrink-0">
                      <a href={item.url} target="_blank" rel="noreferrer noopener">
                        <ExternalLink className="h-4 w-4" /> Open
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
