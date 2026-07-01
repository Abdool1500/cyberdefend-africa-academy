import { Newspaper } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ResearchArticlesView, type ResearchArticleWithBookmark } from "@/components/dashboard/research-articles-view";

export default async function ResearchArticlesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: articles }, { data: bookmarks }] = await Promise.all([
    supabase
      .from("research_articles")
      .select("id, title, author, category, abstract, url, published_at, created_at")
      .order("published_at", { ascending: false }),
    supabase.from("article_bookmarks").select("article_id").eq("user_id", user!.id),
  ]);

  const bookmarkedIds = new Set((bookmarks ?? []).map((b) => b.article_id));
  const items: ResearchArticleWithBookmark[] = (articles ?? []).map((a) => ({
    ...a,
    bookmarked: bookmarkedIds.has(a.id),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Newspaper className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Research Articles</h1>
          <p className="text-sm text-muted-foreground">Search, bookmark, and read the latest cybersecurity research.</p>
        </div>
      </div>

      <ResearchArticlesView userId={user!.id} articles={items} />
    </div>
  );
}
