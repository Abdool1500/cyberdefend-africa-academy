import { FileEdit } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TestimonialsEditor } from "@/components/admin/testimonials-editor";
import { FaqsEditor } from "@/components/admin/faqs-editor";
import type { Faq, Testimonial } from "@/lib/validations/site-settings";

export default async function CMSPage() {
  const supabase = await createClient();

  const { data: rows } = await supabase.from("site_settings").select("key, value").in("key", ["testimonials", "faqs"]);
  const valueByKey = new Map((rows ?? []).map((r) => [r.key, r.value]));
  const testimonials = (valueByKey.get("testimonials") as Testimonial[] | undefined) ?? [];
  const faqs = (valueByKey.get("faqs") as Faq[] | undefined) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <FileEdit className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">CMS</h1>
          <p className="text-sm text-muted-foreground">Manage homepage testimonials and FAQ content.</p>
        </div>
      </div>

      <Tabs defaultValue="testimonials">
        <TabsList>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
          <TabsTrigger value="faqs">FAQs</TabsTrigger>
        </TabsList>
        <TabsContent value="testimonials" className="mt-4">
          <TestimonialsEditor initialItems={testimonials} />
        </TabsContent>
        <TabsContent value="faqs" className="mt-4">
          <FaqsEditor initialItems={faqs} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
