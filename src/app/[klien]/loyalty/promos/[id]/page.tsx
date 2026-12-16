"use client";

import { useState } from "react";
import { CalendarClock, Info, Lock, Share2 } from "lucide-react";
import Link from "@/components/KlienLink";
import { useParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon, StarIcon } from "@/components/icons";
import { canRedeem, getPromo } from "@/data/loyalty";
import { useLevel } from "@/lib/demoTier";
import VoucherArt from "@/components/VoucherArt";
import Barcode from "@/components/Barcode";
import { PromoLabel } from "@/components/VoucherTicket";
import { birthdayVoucherEnd } from "@/data/member";

function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `MOO-${s}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Days the voucher stays valid, read from a "Valid for N days ..." term. */
function validDays(terms: string[]): number | null {
  const m = terms.join(" ").match(/valid for (\d+) days/i);
  return m ? Number(m[1]) : null;
}

function addDays(days: number, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// Notch colour = page background, so the ticket looks punched out at the perforation.
const notch = "absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-[#cde8f8] dark:bg-page";

export default function PromoDetailPage() {
  const router = useKlienRouter();
  const params = useParams<{ id: string }>();
  const promo = getPromo(params.id);
  const [confirming, setConfirming] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const { tier } = useLevel();
  const [copied, setCopied] = useState(false);
  const [showHow, setShowHow] = useState(false);

  if (!promo) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center bg-page px-6 text-center">
        <p className="text-md font-semibold text-ink">Promo not found</p>
        <Link
          href="/loyalty/promos"
          className="mt-4 rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Back to Promos
        </Link>
      </main>
    );
  }

  const enough = canRedeem(promo, tier);
  const days = validDays(promo.terms);
  // Before redeeming: "Valid for 14 days after redemption". After: the real end date.
  const validity = promo.birthday
    ? `Valid until ${birthdayVoucherEnd()}`
    : code && days
      ? `Valid until ${addDays(days)}`
      : days
        ? `Valid ${days} days after redeem`
        : null;
  const terms = promo.terms.filter((t) => !/^valid (for \d+ days|until)/i.test(t));

  const share = () => {
    const data = { title: `${promo.merchant}: ${promo.title}`, text: promo.desc, url: window.location.href };
    if (navigator.share) navigator.share(data).catch(() => {});
    else navigator.clipboard?.writeText(data.url).catch(() => {});
  };

  return (
    <main className="min-h-full bg-brand-header pb-32">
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
          <h1 className="text-2xl font-semibold text-white">Voucher</h1>
        </div>
      </div>

      {/* ── Ticket ── */}
      <article className="mx-5 mt-6 rounded-[24px] bg-white shadow-[0_10px_30px_rgba(26,29,80,0.12)] dark:bg-card">
        {/* top: logo + value */}
        <div className="px-5 pb-5 pt-6">
          <div className="flex items-center gap-4">
            <VoucherArt promo={promo} className="h-20 w-20 shrink-0 rounded-2xl" iconClass="h-10 w-10" />
            <div className="min-w-0 flex-1 text-right">
              {promo.label && <PromoLabel label={promo.label} className="mb-1.5" />}
              <p className="truncate text-xs font-bold uppercase tracking-[0.18em] text-ink/55">{promo.merchant}</p>
              <p className="mt-1 text-2xl font-bold leading-tight text-[#1A1D50] dark:text-ink">{promo.title}</p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#16b0b8]/10 px-2.5 py-0.5 text-xs font-bold text-[#0b7a80] dark:text-teal">
                <StarIcon className="h-3.5 w-3.5" /> {promo.minTier}+
                {promo.points > 0 ? <> &middot; {promo.points.toLocaleString("id-ID")} pts</> : <> &middot; Free</>}
              </span>
            </div>
          </div>

          {/* validity, shown clearly up top */}
          {validity && (
            <div
              className={`mt-5 flex items-center gap-2.5 rounded-2xl px-4 py-3 ${
                promo.birthday
                  ? "bg-[#e8487f]/10 text-[#c22d64] dark:text-[#f58cb0]"
                  : "bg-[#cde8f8]/60 text-[#0f4d50] dark:bg-white/5 dark:text-teal"
              }`}
            >
              <CalendarClock className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide opacity-70">Validity</p>
                <p className="text-[15px] font-bold leading-tight">{validity}</p>
              </div>
            </div>
          )}

          <p className="mt-5 text-center text-[15px] font-semibold leading-snug text-[#1A1D50] dark:text-ink">
            {promo.desc}
          </p>

          {terms.length > 0 && (
            <ul className="mt-5 space-y-1.5">
              {terms.map((t, i) => (
                <li key={i} className="flex gap-2 text-sm leading-snug text-ink/65">
                  <span aria-hidden="true">&middot;</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}

          {/* locked: tell the member which level unlocks it */}
          {!enough && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#cde8f8]/60 p-3.5 dark:bg-white/5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink/60" strokeWidth={2.5} />
              <p className="text-sm leading-snug text-ink/70">
                For <span className="font-semibold text-ink">{promo.minTier}</span> members. You&rsquo;re{" "}
                <span className="font-semibold text-ink">{tier}</span> now. Keep shopping to unlock it.
              </p>
            </div>
          )}
        </div>

        {/* perforation */}
        <div className="relative h-7">
          <span className={`${notch} -left-3.5`} />
          <span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-[#1A1D50]/15 dark:border-white/15" />
          <span className={`${notch} -right-3.5`} />
        </div>

        {/* bottom: barcode (after redeeming) */}
        <div className="px-6 pb-3 pt-3">
          {code ? (
            <div className="animate-sheet-up">
              <Barcode value={code} className="h-16 w-full text-[#1A1D50] dark:text-ink" />
              <p className="mt-2 select-all font-mono text-sm tracking-[0.15em] text-ink/70">NO. {code}</p>
            </div>
          ) : (
            <div className="relative">
              <Barcode value={promo.id} className="h-16 w-full text-[#1A1D50]/15 blur-[2px] dark:text-white/15" />
              <p className="absolute inset-0 flex items-center justify-center gap-1.5 text-sm font-semibold text-ink/55">
                <Lock className="h-4 w-4" strokeWidth={2.5} /> Redeem to get your code
              </p>
            </div>
          )}

          {/* footer: share · validity · info */}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={share}
              aria-label="Share voucher"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/45 transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Share2 className="h-[18px] w-[18px]" />
            </button>
            <p className="min-w-0 flex-1 truncate text-center text-xs text-ink/45">{validity}</p>
            <button
              type="button"
              onClick={() => setShowHow((v) => !v)}
              aria-label="How to use"
              aria-expanded={showHow}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/45 transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Info className="h-[18px] w-[18px]" />
            </button>
          </div>
          {showHow && (
            <p className="mb-2 rounded-2xl bg-[#cde8f8]/60 px-4 py-3 text-xs leading-relaxed text-ink/70 dark:bg-white/5">
              Redeem the voucher, then show the barcode or code to the cashier at {promo.merchant}. Each code can be
              used once.
            </p>
          )}
        </div>
      </article>

      {/* sticky redeem */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[402px] border-t border-[#2a78d8]/15 bg-[#cde8f8]/90 px-5 py-4 backdrop-blur dark:border-line dark:bg-page/90">
        {code ? (
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(code).catch(() => {});
              setCopied(true);
            }}
            className="w-full rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90"
          >
            {copied ? "Code Copied" : "Copy Code"}
          </button>
        ) : (
          <button
            type="button"
            disabled={!enough}
            onClick={() => setConfirming(true)}
            className="w-full rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
          >
            {enough ? (promo.birthday ? "Use Birthday Voucher" : "Redeem Voucher") : `Available from ${promo.minTier}`}
          </button>
        )}
      </div>

      {/* confirm sheet */}
      {confirming && (
        <div className="fixed inset-0 z-50 mx-auto flex max-w-[402px] items-end p-2">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setConfirming(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <div className="animate-sheet-up relative w-full overflow-hidden rounded-[2.5rem] bg-card px-6 pb-8 pt-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              aria-label="Close"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>

            <div className="mt-4 flex justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#16b0b8]/10 text-[#0b7a80]">
                <StarIcon className="h-8 w-8" />
              </span>
            </div>
            <h2 className="mt-5 text-center text-xl font-semibold text-ink">Redeem this voucher?</h2>
            <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
              You&rsquo;ll get a code for <span className="font-bold text-ink">{promo.title}</span> at{" "}
              {promo.merchant}.
            </p>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  setCode(genCode());
                }}
                className="w-full rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-4 text-lg font-semibold text-white shadow-lg"
              >
                Confirm Redeem
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="w-full rounded-full py-4 text-md font-semibold text-ink/70"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
