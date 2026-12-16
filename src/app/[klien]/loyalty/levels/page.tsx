"use client";

import { useEffect, useRef, useState } from "react";
import { useKlienRouter } from "@/lib/client";
import { Check, Lock, Star } from "lucide-react";
import { ArrowLeftIcon } from "@/components/icons";
import VoucherTicket from "@/components/VoucherTicket";
import { tierCard } from "@/components/LoyaltyCard";
import { EARN_RATE, TIERS, TOTAL_SPEND, visiblePromos, type Tier } from "@/data/loyalty";
import { isBirthdayMonth } from "@/data/member";
import { DEMO_SPEND, useDemoTier, useLevel } from "@/lib/demoTier";

const fmt = (n: number) => n.toLocaleString("id-ID");

// Solid dot colour per tier on the timeline (bronze, silver, gold).
const tierDot: Record<Tier, string> = {
  Crew: "bg-gradient-to-br from-[#5b3a1f] to-[#c08a4c]",
  Club: "bg-gradient-to-br from-[#6b7280] to-[#d1d5db]",
  Circle: "bg-gradient-to-br from-[#a16207] to-[#facc15]",
};

const sectionTitle = "text-xl font-bold tracking-tight text-[#1A1D50] dark:text-ink";

export default function LevelsPage() {
  const router = useKlienRouter();
  const lv = useLevel();
  const demo = useDemoTier();
  const spend = demo ? DEMO_SPEND[demo] : TOTAL_SPEND;
  const current = lv.level - 1; // 0-based index of the member's tier

  // Start on the next level to unlock (or the top level once everything is unlocked).
  const [selected, setSelected] = useState(Math.min(current + 1, TIERS.length - 1));
  const scroller = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);

  // Reset the selection when the previewed tier changes (adjust state during render).
  const [prevCurrent, setPrevCurrent] = useState(current);
  if (prevCurrent !== current) {
    setPrevCurrent(current);
    setSelected(Math.min(current + 1, TIERS.length - 1));
  }

  // Keep the selected card centred (first paint and tier changes).
  useEffect(() => {
    cards.current[Math.min(current + 1, TIERS.length - 1)]?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [current]);

  const select = (i: number) => {
    setSelected(i);
    cards.current[i]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  };

  // Keep the selection in sync with swiping.
  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    cards.current.forEach((c, i) => {
      if (!c) return;
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    if (best !== selected) setSelected(best);
  };

  const sel = TIERS[selected];
  const locked = selected > current;
  const need = Math.max(sel.min - spend, 0);
  const tierIndex = (t: Tier) => TIERS.findIndex((x) => x.tier === t);
  // Vouchers a member at the selected level can redeem; ones new at this level first.
  const available = visiblePromos(isBirthdayMonth())
    .filter((p) => tierIndex(p.minTier) <= selected)
    .sort((a, b) => tierIndex(b.minTier) - tierIndex(a.minTier));
  const vouchers = available.length;

  // Timeline fill: whole steps reached + progress through the current step.
  const steps = TIERS.length - 1;
  const fill = Math.min(((current + (lv.nextTier ? lv.progress / 100 : 0)) / steps) * 100, 100);

  return (
    <main className="min-h-full bg-brand-header pb-24">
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
          <h1 className="text-2xl font-semibold text-white">My Level</h1>
        </div>
        <p className="mt-4 text-sm text-white/85">
          You&rsquo;re a <span className="font-bold text-white">{lv.tier}</span> member
          {lv.nextTier ? <> &middot; {lv.progress}% to {lv.nextTier}</> : <> &middot; highest level</>}
        </p>
      </div>

      {/* ── Level journey panel: cards, timeline, status ── */}
      <section className="mx-5 mt-6 overflow-hidden rounded-[28px] bg-[#16203f] pb-6 shadow-[0_12px_30px_rgba(16,24,48,0.35)]">
      {/* level cards (swipe or tap) */}
      <div
        ref={scroller}
        onScroll={onScroll}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[calc(50%-75px)] pb-6 pt-7"
      >
        {TIERS.map((t, i) => {
          const isLocked = i > current;
          const isSel = i === selected;
          return (
            <button
              key={t.tier}
              ref={(el) => {
                cards.current[i] = el;
              }}
              type="button"
              onClick={() => select(i)}
              aria-pressed={isSel}
              aria-label={`${t.tier}${isLocked ? " (locked)" : ""}`}
              className="relative shrink-0 snap-center"
            >
              {/* raised plate behind the selected card */}
              <span
                aria-hidden="true"
                className={`absolute -left-3 -top-3 h-full w-full rounded-[26px] bg-white/20 transition-opacity ${
                  isSel ? "opacity-100" : "opacity-0"
                }`}
              />
              <span
                className={`relative flex h-[150px] w-[150px] flex-col items-center justify-center overflow-hidden rounded-[24px] border-2 border-white/70 bg-gradient-to-br text-white shadow-lg transition ${
                  tierCard[t.tier].bg
                } ${isSel ? "scale-100" : "scale-90 opacity-70"} ${isLocked ? "grayscale-[0.6]" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:repeating-linear-gradient(-45deg,#fff_0_1px,transparent_1px_7px)]"
                />
                {isLocked ? (
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-[#1A1D50] shadow-md">
                    <Lock className="h-6 w-6" strokeWidth={2.5} />
                  </span>
                ) : (
                  <Star className="relative h-12 w-12 fill-current" strokeWidth={0} />
                )}
                <span className="relative mt-2 text-2xl font-extrabold tracking-tight">{t.tier}</span>
                <span className="relative text-xs font-semibold opacity-80">Level {i + 1}</span>

              </span>
            </button>
          );
        })}
      </div>

      {/* timeline */}
      <div className="px-6">
        <div className="relative h-7">
          {/* track + fill */}
          <div className="absolute inset-x-3 top-1/2 h-2 -translate-y-1/2 rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ffe2b8] to-white"
              style={{ width: `${fill}%` }}
            />
          </div>
          {/* dots */}
          {TIERS.map((t, i) => {
            const reached = i <= current;
            return (
              <button
                key={t.tier}
                type="button"
                onClick={() => select(i)}
                aria-label={`Show ${t.tier}`}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `calc(12px + (100% - 24px) * ${i / steps})` }}
              >
                <span
                  className={`block h-7 w-7 rounded-full border-[3px] transition ${
                    reached ? `${tierDot[t.tier]} border-white` : "border-white/40 bg-[#4b5563]"
                  } ${i === selected ? "scale-110 shadow-[0_0_0_4px_rgba(255,255,255,0.35)]" : ""}`}
                />
              </button>
            );
          })}
        </div>

        {/* labels under each dot */}
        <div className="relative mt-2 h-10">
          {TIERS.map((t, i) => (
            <div
              key={t.tier}
              className="absolute -translate-x-1/2 whitespace-nowrap text-center"
              style={{ left: `calc(12px + (100% - 24px) * ${i / steps})` }}
            >
              <p className={`text-xs font-bold ${i === current ? "text-white" : "text-white/70"}`}>{t.tier}</p>
              <p className="text-[11px] text-white/70">
                {i === current && lv.nextTier ? `${lv.progress}%` : `Rp ${fmt(t.min)}`}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Status for the selected level ── */}
      <div className="mt-5 flex flex-col items-center px-6 text-center">
        {locked ? (
          <span className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-base font-semibold text-white backdrop-blur">
            <Lock className="h-4 w-4" strokeWidth={2.5} /> Spend Rp {fmt(need)}
          </span>
        ) : (
          <span className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-base font-semibold text-white backdrop-blur">
            <Check className="h-4 w-4" strokeWidth={3} />
            {selected === current ? "Your current level" : "Unlocked"}
          </span>
        )}
        <p className="mt-3 text-[15px] leading-relaxed text-white">
          {locked ? (
            <>
              Unlock <span className="font-bold uppercase">{sel.tier}</span> by purchasing Rp {fmt(need)} more.
            </>
          ) : selected === current ? (
            lv.nextTier ? (
              <>
                You&rsquo;re at <span className="font-bold uppercase">{sel.tier}</span>. Spend Rp {fmt(lv.toNext)} more
                to reach {lv.nextTier}.
              </>
            ) : (
              <>
                You&rsquo;ve reached <span className="font-bold uppercase">{sel.tier}</span>, our highest level.
              </>
            )
          ) : (
            <>
              You&rsquo;ve passed <span className="font-bold uppercase">{sel.tier}</span>.
            </>
          )}
        </p>
      </div>
      </section>

      {/* ── Benefits of the selected level ── */}
      <div className="mt-8 px-5">
        <h2 className={sectionTitle}>{sel.tier} Benefits</h2>
        <div className="mt-3 rounded-[24px] border border-[#2a78d8] bg-[#e7f3fc] p-4 shadow-[0_5px_0_#1b6fd6] dark:border-[#01D3E6] dark:bg-card dark:shadow-[0_5px_0_#01D3E6]">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-4 dark:bg-white/5">
              <p className="text-sm text-ink/55">Earn rate</p>
              <p className="mt-1 text-xl font-bold text-[#1A1D50] dark:text-ink">{EARN_RATE[sel.tier]}%</p>
            </div>
            <div className="rounded-2xl bg-white p-4 dark:bg-white/5">
              <p className="text-sm text-ink/55">Vouchers</p>
              <p className="mt-1 text-xl font-bold text-[#1A1D50] dark:text-ink">{vouchers}</p>
            </div>
          </div>
          <p className="mt-3 px-1 text-sm leading-relaxed text-ink/65">
            {sel.min === 0 ? "Starts from your first purchase." : `Total spend from Rp ${fmt(sel.min)}.`} Points are
            counted from spend after discount, before tax.
          </p>
        </div>
      </div>

      {/* ── Vouchers available at the selected level ── */}
      <div className="mt-8 px-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className={sectionTitle}>Available Vouchers</h2>
          <span className="shrink-0 text-sm font-semibold text-ink/50">{vouchers} vouchers</span>
        </div>
        <p className="mt-1 text-sm leading-snug text-ink/60">
          {locked ? (
            <>Unlock {sel.tier} to redeem the vouchers marked with a lock.</>
          ) : (
            <>Vouchers you can redeem as a {sel.tier} member.</>
          )}
        </p>

        <div className="mt-4 space-y-3.5">
          {available.map((p) => (
            <VoucherTicket
              key={p.id}
              promo={p}
              locked={tierIndex(p.minTier) > current}
              isNew={selected > 0 && tierIndex(p.minTier) === selected}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
