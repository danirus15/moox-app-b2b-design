"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import NewsCard from "@/components/NewsCard";
import { news, newsFilters, type NewsFilter } from "@/data/news";

export default function WhatsNewPage() {
  const [filter, setFilter] = useState<NewsFilter>("All");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const items = [...news]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((n) => filter === "All" || n.category === filter)
    .filter((n) => !q || `${n.title} ${n.excerpt} ${n.category}`.toLowerCase().includes(q));

  return (
    <main className="min-h-full bg-brand-header pb-36">
      <div className="px-5 pt-12">
        <h1 className="text-2xl font-semibold text-white">What&rsquo;s New</h1>
        <p className="mt-1 text-sm text-white/80">Latest launches, events and promos from MOO.</p>

        {/* search */}
        <label className="mt-5 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-card">
          <Search className="h-5 w-5 shrink-0 text-ink/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search news and promos"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-[#1A1D50] outline-none placeholder:text-ink/40 dark:text-ink [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-ink/40">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
      </div>

      {/* category filter (scrolls sideways) */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5">
        {newsFilters.map((f) => {
          const on = f === filter;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={on}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                on
                  ? "border-[#1b6fd6] bg-[#1b6fd6] text-white dark:border-[#01D3E6] dark:bg-[#01D3E6] dark:text-[#0b1a2b]"
                  : "border-black/10 bg-white text-[#1A1D50] dark:border-white/10 dark:bg-card dark:text-ink"
              }`}
            >
              {f}
            </button>
          );
        })}
        <span aria-hidden="true" className="w-1 shrink-0" />
      </div>

      <div className="mt-5 space-y-5 px-5">
        {items.map((item) => (
          <NewsCard key={item.id} item={item} variant="stacked" />
        ))}

        {items.length === 0 && (
          <div className="rounded-[22px] bg-white/70 px-6 py-10 text-center dark:bg-card">
            <p className="font-semibold text-[#1A1D50] dark:text-ink">No results</p>
            <p className="mt-1 text-sm text-ink/55">Try another keyword or category.</p>
          </div>
        )}
      </div>
    </main>
  );
}
