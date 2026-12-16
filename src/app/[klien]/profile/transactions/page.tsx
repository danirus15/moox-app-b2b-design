"use client";

import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon, ChevronRightIcon } from "@/components/icons";
import { blueCard, blueCardPress } from "@/components/cardStyles";
import { purchases, statusStyle, typeLabel, typeStyle } from "./data";

export default function TransactionsPage() {
  const router = useKlienRouter();

  return (
    <main className="min-h-full bg-brand-header pb-36">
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
          <h1 className="text-2xl font-semibold text-white">Purchase History</h1>
        </div>

        <div className="mt-6 space-y-5">
          {purchases.map((p) => (
            <Link
              key={p.id}
              href={`/profile/transactions/${p.id}`}
              className={`${blueCard} ${blueCardPress}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-ink/45">{p.id}</span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${typeStyle[p.type]}`}
                  >
                    {typeLabel[p.type]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[p.status]}`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white dark:bg-white/10">
                  <img src={p.img} alt="" className="h-12 w-auto object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-[#1A1D50] dark:text-ink">{p.name}</p>
                  <p className="truncate text-sm text-ink/55">{p.variant}</p>
                  <p className="mt-1 text-xs text-ink/45">
                    {p.date} · {p.qty} item{p.qty > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#2a78d8]/20 pt-3 dark:border-[#01D3E6]/20">
                <span className="text-sm font-medium text-ink/60">Total</span>
                <span className="flex items-center gap-1">
                  <span className="text-base font-bold text-[#1A1D50] dark:text-ink">{p.price}</span>
                  <ChevronRightIcon className="h-4 w-4 text-ink/40" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
