"use client";

import Link from "@/components/KlienLink";
import { useParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { useState } from "react";
import { CalendarDays, Copy, Gift, PlusCircle } from "lucide-react";
import { ArrowLeftIcon } from "@/components/icons";
import Barcode from "@/components/Barcode";
import { getPointTx } from "@/data/loyalty";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <span className="shrink-0 text-sm text-ink/55">{label}</span>
      <span className="text-right text-sm font-medium text-[#1A1D50] dark:text-ink">{value}</span>
    </div>
  );
}

// Notch colour = page background, so the ticket looks punched out at the perforation.
const notch = "absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-[#cde8f8] dark:bg-page";

export default function PointTxDetailPage() {
  const router = useKlienRouter();
  const params = useParams<{ id: string }>();
  const tx = getPointTx(params.id);
  const [copied, setCopied] = useState(false);

  if (!tx) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center bg-page px-6 text-center">
        <p className="text-md font-semibold text-ink">Transaction not found</p>
        <Link
          href="/loyalty"
          className="mt-4 rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Back to Points
        </Link>
      </main>
    );
  }

  const earned = tx.points > 0;
  const Icon = earned ? PlusCircle : Gift;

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
          <h1 className="text-2xl font-semibold text-white">Point Detail</h1>
        </div>
      </div>

      {/* ── Ticket ── */}
      <article className="mx-5 mt-6 rounded-[24px] bg-white shadow-[0_10px_30px_rgba(26,29,80,0.12)] dark:bg-card">
        {/* top: icon + points */}
        <div className="px-5 pb-5 pt-6">
          <div className="flex items-center gap-4">
            <span
              className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${
                earned ? "from-[#17a93a] to-[#16c0c6]" : "from-[#1b6fd6] to-[#7b5cf0]"
              }`}
            >
              <Icon className="h-10 w-10" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1 text-right">
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  earned ? "bg-[#17a93a]/10 text-[#17a93a]" : "bg-[#e03030]/10 text-[#e03030]"
                }`}
              >
                {earned ? "Earned" : "Redeemed"}
              </span>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.18em] text-ink/55">MOO Points</p>
              <p className={`mt-0.5 text-[32px] font-bold leading-none ${earned ? "text-[#17a93a]" : "text-[#e03030]"}`}>
                {earned ? "+" : ""}
                {tx.points.toLocaleString("id-ID")}
                <span className="ml-1 text-base font-semibold">pts</span>
              </p>
            </div>
          </div>

          {/* date, shown clearly up top */}
          <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-[#cde8f8]/60 px-4 py-3 text-[#0f4d50] dark:bg-white/5 dark:text-teal">
            <CalendarDays className="h-5 w-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide opacity-70">Date</p>
              <p className="text-[15px] font-bold leading-tight">{tx.date}</p>
            </div>
          </div>

          <p className="mt-5 text-center text-[15px] font-semibold leading-snug text-[#1A1D50] dark:text-ink">
            {tx.title}
          </p>
          <p className="mt-2 text-center text-sm leading-relaxed text-ink/65">{tx.detail}</p>
        </div>

        {/* perforation */}
        <div className="relative h-7">
          <span className={`${notch} -left-3.5`} />
          <span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-[#1A1D50]/15 dark:border-white/15" />
          <span className={`${notch} -right-3.5`} />
        </div>

        {/* bottom: redeem code (barcode) or transaction details */}
        <div className="px-6 pb-5 pt-3">
          {tx.code ? (
            <>
              <Barcode value={tx.code} className="h-16 w-full text-black dark:rounded-lg dark:bg-white dark:text-black" />
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="select-all font-mono text-sm tracking-[0.15em] text-ink/70">NO. {tx.code}</p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(tx.code!).catch(() => {});
                    setCopied(true);
                  }}
                  className="flex shrink-0 items-center gap-1 rounded-full bg-[#1b6fd6]/10 px-2.5 py-1 text-xs font-semibold text-[#1b6fd6] dark:bg-[#01D3E6]/15 dark:text-[#01D3E6]"
                >
                  <Copy className="h-3.5 w-3.5" /> {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-3 text-center text-xs text-ink/50">
                Show this code at the store or partner outlet to claim.
              </p>
            </>
          ) : (
            <p className="text-center text-sm text-ink/55">Points have been added to your balance.</p>
          )}

          <div className="mt-4 border-t border-[#1A1D50]/10 pt-3 dark:border-white/10">
            <Row label="Type" value={earned ? "Earned" : "Redeemed"} />
            <Row label="Reference" value={tx.id} />
          </div>
        </div>
      </article>
    </main>
  );
}
