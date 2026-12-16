"use client";

import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon, ChevronRightIcon } from "@/components/icons";
import LoyaltyCard from "@/components/LoyaltyCard";
import { pointTransactions } from "@/data/loyalty";

export default function LoyaltyPage() {
  const router = useKlienRouter();

  return (
    <main className="min-h-full bg-brand-header pb-16">
      <div className="px-5 pt-12">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Back"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white shadow-sm backdrop-blur-md"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-semibold text-white">MOO Points</h1>
        </div>

        <LoyaltyCard className="mt-6" />

        {/* activity */}
        <h2 className="mt-8 text-xl font-semibold text-[#1A1D50] dark:text-ink">Activity</h2>
        <div className="mt-3 space-y-3.5">
          {pointTransactions.map((t) => {
            const earned = t.points > 0;
            return (
              <Link
                key={t.id}
                href={`/loyalty/transactions/${t.id}`}
                className="flex items-center gap-3 rounded-[20px] border border-[#2a78d8] dark:border-[#01D3E6] bg-[#e7f3fc] px-4 py-3.5 shadow-[0_5px_0_#1b6fd6] dark:shadow-[0_5px_0_#01D3E6] transition active:translate-y-[2px] active:shadow-[0_3px_0_#1b6fd6] dark:active:shadow-[0_3px_0_#01D3E6] dark:bg-card"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-[#1A1D50] dark:text-ink">{t.title}</p>
                  <p className="mt-0.5 text-sm text-ink/45">{t.date}</p>
                </div>
                <span
                  className={`shrink-0 text-lg font-bold ${earned ? "text-[#17a93a]" : "text-[#e03030]"}`}
                >
                  {earned ? "+" : ""}
                  {t.points}
                </span>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-ink/30" />
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
