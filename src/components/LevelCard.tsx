"use client";

import Link from "@/components/KlienLink";
import { ChevronRight, Star } from "lucide-react";
import { tierCard } from "@/components/LoyaltyCard";
import PointsInfo from "@/components/PointsInfo";
import { DEMO_SPEND, useDemoTier, useLevel } from "@/lib/demoTier";
import { POINTS, TOTAL_SPEND } from "@/data/loyalty";

/** Points + tier + progress card. Shared by Profile and Redeem. */
export default function LevelCard() {
  const lv = useLevel();
  const demo = useDemoTier();
  const spend = demo ? DEMO_SPEND[demo] : TOTAL_SPEND;
  const fmt = (n: number) => n.toLocaleString("id-ID");
  const skin = tierCard[lv.tier];

  return (
    <div
      className={`relative overflow-hidden rounded-[24px] border bg-gradient-to-br text-white backdrop-blur-xl ${skin.bg} ${skin.border} ${skin.lip}`}
    >
      {/* diagonal pinstripes, same texture as the loyalty card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:repeating-linear-gradient(-45deg,#fff_0_1px,transparent_1px_7px)]"
      />

      <Link href="/loyalty" className="relative block px-5 pb-2 pt-4">
        {/* points + tier */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-[32px] font-medium leading-none tracking-tight">{fmt(POINTS)}</p>
          <span
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-sm ${skin.badge}`}
          >
            <Star className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
            {lv.tier}
          </span>
        </div>

        {/* progress */}
        <div className="mt-2 flex items-center gap-4">
          <div
            className="h-3.5 flex-1 overflow-hidden rounded-full bg-white/25"
            role="progressbar"
            aria-valuenow={lv.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progress to ${lv.nextTier ?? lv.tier}`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ffe2b8] to-white"
              style={{ width: `${lv.progress}%` }}
            />
          </div>
          <span className="shrink-0 text-lg font-semibold">{lv.progress}%</span>
        </div>
        <p className="mt-1.5 text-[11px] text-white/80">Total spend: Rp {fmt(spend)}</p>
      </Link>

      {/* footer strip */}
      <div className="relative flex items-center gap-1 bg-white px-3 py-2 text-[13px] text-ink/70 dark:bg-card">
        <span className="min-w-0 flex-1 truncate pl-1">
          {lv.nextTier
            ? <>Rp {fmt(lv.toNext)} more to {lv.nextTier}</>
            : <>You&rsquo;ve reached the highest level</>}
        </span>
        <PointsInfo tier={lv.tier} />
        <Link
          href="/loyalty/levels"
          className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#1b6fd6] px-3 py-1 text-xs font-semibold text-white dark:bg-[#01D3E6] dark:text-[#0b1a2b]"
        >
          My Level <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
