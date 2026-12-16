"use client";

import Link from "@/components/KlienLink";
import { useParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { CalendarDays } from "lucide-react";
import { ArrowLeftIcon } from "@/components/icons";
import { categoryChip } from "@/components/NewsCard";
import { formatShortDate } from "@/data/booking";
import { getNews } from "@/data/news";

export default function NewsDetailPage() {
  const router = useKlienRouter();
  const params = useParams<{ id: string }>();
  const item = getNews(params.id);

  if (!item) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center bg-page px-6 text-center">
        <p className="text-lg font-semibold text-ink">Post not found</p>
        <Link
          href="/whats-new"
          className="mt-4 rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Back to What&rsquo;s New
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-[#cde8f8] pb-28 dark:bg-page">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" className="aspect-[4/3] w-full bg-white object-cover" />
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Back"
          className="absolute left-5 top-12 flex h-11 w-11 items-center justify-center rounded-2xl bg-black/25 text-white shadow-sm backdrop-blur-md"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-[#ffffff] px-5 pt-6 dark:bg-page">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${categoryChip[item.category]}`}>{item.category}</span>
          <span className="text-sm text-ink/50">{formatShortDate(item.date)}</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold leading-snug text-[#1A1D50] dark:text-ink">{item.title}</h1>

        {item.period && (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-[#0f4d50] dark:bg-white/5 dark:text-teal">
            <CalendarDays className="h-4 w-4 shrink-0" /> {item.period}
          </p>
        )}

        <div className="mt-5 space-y-4">
          {item.body.map((p, i) => (
            <p key={i} className="text-base leading-relaxed text-ink/75">
              {p}
            </p>
          ))}
        </div>

        {item.cta && (
          <Link
            href={item.cta.href}
            className="mt-8 block rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-3.5 text-center text-base font-semibold text-white shadow-lg"
          >
            {item.cta.label}
          </Link>
        )}
      </div>
    </main>
  );
}
