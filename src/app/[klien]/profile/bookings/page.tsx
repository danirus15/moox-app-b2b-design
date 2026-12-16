"use client";

import { Suspense } from "react";
import Link from "@/components/KlienLink";
import { CalendarDays } from "lucide-react";
import { blueCard, blueCardPress } from "@/components/cardStyles";
import { useSearchParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon, ChevronRightIcon } from "@/components/icons";
import { bookings, getStore, formatShortDate, statusStyle } from "@/data/booking";

function BookingsInner() {
  const router = useKlienRouter();
  const searchParams = useSearchParams();
  const empty = searchParams.get("empty") === "1" || bookings.length === 0;

  const header = (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Back"
        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white shadow-sm backdrop-blur-md"
      >
        <ArrowLeftIcon className="h-5 w-5" />
      </button>
      <h1 className="text-2xl font-semibold text-white">My Bookings</h1>
    </div>
  );

  if (empty) {
    return (
      <main className="min-h-full bg-brand-header pb-16">
        <div className="px-5 pt-12">
          {header}
          <div className="mt-20 flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--acc)]/10">
              <svg viewBox="0 0 24 24" className="h-12 w-12 text-[var(--acc)]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-ink">No Bookings Yet</h2>
            <p className="mt-2 max-w-[18rem] text-sm text-ink/55">
              You don&rsquo;t have any bookings yet. Book a free eye check at your
              nearest Kacamatamoo store.
            </p>
            <Link
              href="/booking"
              className="mt-8 w-full max-w-[18rem] rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-center text-lg font-semibold text-white shadow-lg"
            >
              Book Eye Check
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-brand-header pb-36">
      <div className="px-5 pt-12">
        {header}

        <div className="mt-6 space-y-5">
          {bookings.map((b) => {
            const store = getStore(b.storeId);
            return (
              <Link
                key={b.id}
                href={`/profile/bookings/${b.id}`}
                className={`${blueCard} ${blueCardPress}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink/45">{b.id}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[b.status]}`}>
                    {b.status}
                  </span>
                </div>
                <p className="mt-2 text-base font-semibold text-[#1A1D50] dark:text-ink">{store?.name}</p>
                <p className="text-sm text-ink/55">{store?.city}</p>
                <div className="mt-3 flex items-center justify-between border-t border-[#2a78d8]/20 pt-3 dark:border-[#01D3E6]/20">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1D50] dark:text-ink">
                    <CalendarDays className="h-4 w-4 text-[#0f4d50] dark:text-teal" />
                    {formatShortDate(b.date)}
                  </span>
                  <ChevronRightIcon className="h-4 w-4 text-ink/40" />
                </div>
              </Link>
            );
          })}
        </div>

        <Link
          href="/booking"
          className="mt-7 flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90"
        >
          + New Booking
        </Link>
      </div>
    </main>
  );
}

export default function BookingsPage() {
  return (
    <Suspense fallback={<main className="min-h-full bg-brand-header" />}>
      <BookingsInner />
    </Suspense>
  );
}
