import Link from "@/components/KlienLink";
import { ChevronRight } from "lucide-react";
import { formatShortDate } from "@/data/booking";
import type { NewsCategory, NewsItem } from "@/data/news";

const card =
  "border border-[#2a78d8] bg-[#e7f3fc] shadow-[0_5px_0_#1b6fd6] transition active:translate-y-[2px] active:shadow-[0_3px_0_#1b6fd6] dark:border-[#01D3E6] dark:bg-card dark:shadow-[0_5px_0_#01D3E6] dark:active:shadow-[0_3px_0_#01D3E6]";

export const categoryChip: Record<NewsCategory, string> = {
  "New Launch": "bg-[#1b6fd6]/10 text-[#1b6fd6] dark:bg-[#01D3E6]/15 dark:text-[#01D3E6]",
  Events: "bg-[#7b5cf0]/10 text-[#6a4be0] dark:bg-[#7b5cf0]/20 dark:text-[#b4a2ff]",
  Collaboration: "bg-[#d63a8a]/10 text-[#c22d79] dark:bg-[#d63a8a]/20 dark:text-[#f58cc0]",
  Tips: "bg-[#17a93a]/10 text-[#138a30] dark:bg-[#17a93a]/20 dark:text-[#5fd97d]",
  Promo: "bg-[#f97316]/10 text-[#e0630b] dark:bg-[#f97316]/20 dark:text-[#fb923c]",
};

/**
 * News / promo card.
 * - "row" (Home): thumbnail on the left, text on the right.
 * - "stacked" (What's New list): photo on top, title below.
 */
export default function NewsCard({ item, variant = "row" }: { item: NewsItem; variant?: "row" | "stacked" }) {
  const meta = (
    <div className="flex items-center gap-2">
      <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${categoryChip[item.category]}`}>
        {item.category}
      </span>
      <span className="truncate text-xs text-ink/50">{formatShortDate(item.date)}</span>
    </div>
  );

  if (variant === "stacked") {
    return (
      <Link href={`/whats-new/${item.id}`} className={`block overflow-hidden rounded-[22px] ${card}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" className="aspect-[16/9] w-full bg-white object-cover" />
        <div className="p-4">
          {meta}
          <p className="mt-1.5 text-[17px] font-bold leading-snug text-[#1A1D50] dark:text-ink">{item.title}</p>
          <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink/60">{item.excerpt}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/whats-new/${item.id}`} className={`flex items-center gap-3 rounded-[20px] p-3 ${card}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl bg-white object-cover" />
      <div className="min-w-0 flex-1">
        {meta}
        <p className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug text-[#1A1D50] dark:text-ink">
          {item.title}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-ink/30" />
    </Link>
  );
}
