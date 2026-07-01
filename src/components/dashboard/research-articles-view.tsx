"use client";

import { useMemo, useState } from "react";
import { Bookmark, ExternalLink, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ResearchArticle } from "@/types/database";

export type ResearchArticleWithBookmark = ResearchArticle & { bookmarked: boolean };

export function ResearchArticlesView({
  userId,
  articles,
}: {
  userId: string;
  articles: ResearchArticleWithBookmark[];
}) {
  const supabase = createClient();
  const [items, setItems] = useState(articles);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showBookmarked, setShowBookmarked] = useState(false);

  const categories = useMemo(
    () => [...new Set(items.map((a) => a.category).filter((c): c is string => Boolean(c)))],
    [items],
  );

  const filtered = items.filter((article) => {
    if (showBookmarked && !article.bookmarked) return false;
    if (category !== "all" && article.category !== category) return false;
    if (search && !`${article.title} ${article.abstract ?? ""}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  async function toggleBookmark(article: ResearchArticleWithBookmark) {
    setItems((prev) => prev.map((a) => (a.id === article.id ? { ...a, bookmarked: !a.bookmarked } : a)));
    if (article.bookmarked) {
      await supabase.from("article_bookmarks").delete().eq("user_id", userId).eq("article_id", article.id);
    } else {
      await supabase.from("article_bookmarks").insert({ user_id: userId, article_id: article.id });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={showBookmarked ? "default" : "outline"}
          className={showBookmarked ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400" : "border-white/15"}
          onClick={() => setShowBookmarked((v) => !v)}
        >
          <Bookmark className="h-4 w-4" /> Bookmarked
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {filtered.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">No articles found.</p>
        ) : (
          filtered.map((article) => (
            <div key={article.id} className="glass flex flex-col gap-2 rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">{article.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {article.author && <span>{article.author}</span>}
                    {article.category && <Badge variant="secondary">{article.category}</Badge>}
                    {article.published_at && (
                      <span>{new Date(article.published_at).toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => toggleBookmark(article)}
                  aria-label={article.bookmarked ? "Remove bookmark" : "Add bookmark"}
                  className={article.bookmarked ? "text-cyan-400" : "text-muted-foreground hover:text-cyan-400"}
                >
                  <Bookmark className={`h-4 w-4 ${article.bookmarked ? "fill-cyan-400" : ""}`} />
                </button>
              </div>
              {article.abstract && <p className="text-sm text-muted-foreground">{article.abstract}</p>}
              {article.url && (
                <Button asChild size="sm" variant="outline" className="w-fit border-white/15">
                  <a href={article.url} target="_blank" rel="noreferrer noopener">
                    <ExternalLink className="h-4 w-4" /> Read More
                  </a>
                </Button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
