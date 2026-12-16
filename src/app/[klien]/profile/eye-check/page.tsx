"use client";

import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon, ChevronRightIcon } from "@/components/icons";
import { eyeChecks } from "@/data/eyecheck";
import { formatShortDate, getStore } from "@/data/booking";

export default function EyeCheckListPage() {
  const router = useKlienRouter();

  const sorted = [...eyeChecks].sort((a, b) => b.date.localeCompare(a.date));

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
          <h1 className="text-2xl font-semibold text-white">Eye Check History</h1>
        </div>

        <div className="mt-6 space-y-3.5">
          {sorted.length === 0 ? (
            <p className="py-16 text-center text-base font-medium text-ink/50">No eye check records yet.</p>
          ) : (
            sorted.map((ec) => (
              <Link
                key={ec.id}
                href={`/profile/eye-check/${ec.id}`}
                className="flex items-center gap-3 rounded-[20px] border border-[#2a78d8] dark:border-[#01D3E6] bg-[#e7f3fc] px-4 py-3.5 shadow-[0_5px_0_var(--acc)] dark:shadow-[0_5px_0_#01D3E6] transition active:translate-y-[2px] active:shadow-[0_3px_0_var(--acc)] dark:active:shadow-[0_3px_0_#01D3E6] dark:bg-card"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-[#1A1D50] dark:text-ink">
                    {formatShortDate(ec.date)}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-ink/45">
                    {getStore(ec.storeId)?.name ?? ec.id}
                  </p>
                </div>
                {/* sphere R / L */}
                <div className="shrink-0 text-right">
                  <p className="text-base font-bold text-[var(--acc)]">
                    {ec.od.sphere} <span className="text-ink/30">/</span> {ec.os.sphere}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">R / L</p>
                </div>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-ink/30" />
              </Link>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
