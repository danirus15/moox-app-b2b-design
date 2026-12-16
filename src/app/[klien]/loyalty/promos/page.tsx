"use client";

import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon } from "@/components/icons";
import LevelCard from "@/components/LevelCard";
import VoucherArt from "@/components/VoucherArt";
import VoucherTicket from "@/components/VoucherTicket";
import { birthdayVoucherEnd, isBirthdayMonth } from "@/data/member";
import { canRedeem, promos } from "@/data/loyalty";
import { useLevel } from "@/lib/demoTier";

const card =
  "border border-[#2a78d8] bg-[#e7f3fc] shadow-[0_5px_0_#1b6fd6] transition active:translate-y-[2px] active:shadow-[0_3px_0_#1b6fd6] dark:border-[#01D3E6] dark:bg-card dark:shadow-[0_5px_0_#01D3E6] dark:active:shadow-[0_3px_0_#01D3E6]";
const sectionTitle = "text-xl font-bold tracking-tight text-[#1A1D50] dark:text-ink";

export default function PromosPage() {
  const router = useKlienRouter();
  const { tier } = useLevel();
  const partner = promos.filter((p) => p.kind === "partner" && canRedeem(p, tier));
  const internal = promos.filter((p) => p.kind === "internal" && !p.birthday);
  const birthday = isBirthdayMonth() ? promos.filter((p) => p.birthday) : [];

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
          <h1 className="text-2xl font-semibold text-white">Redeem</h1>
        </div>

        {/* cover: the member's level card */}
        <div className="mt-6">
          <LevelCard />
        </div>

        {/* birthday voucher: only in the member's birthday month */}
        {birthday.length > 0 && (
          <div className="mt-7">
            <h2 className={sectionTitle}>Happy Birthday!</h2>
            <p className="mt-1 text-sm leading-snug text-ink/60">
              Your birthday voucher is in your account. Use it before{" "}
              <span className="font-semibold text-ink">{birthdayVoucherEnd()}</span>.
            </p>
            <div className="mt-4 space-y-3.5">
              {birthday.map((p) => (
                <VoucherTicket key={p.id} promo={p} />
              ))}
            </div>
          </div>
        )}

        {/* eligibility note */}
        <div className="mt-7">
          <h2 className={sectionTitle}>Partner Vouchers</h2>
          <p className="mt-1 text-sm leading-snug text-ink/60">
            You&rsquo;re a <span className="font-semibold text-ink">{tier}</span> member, so these
            vouchers are available for you to redeem.
          </p>
        </div>
      </div>

      {/* partner vouchers: horizontal slider */}
      <div className="no-scrollbar mt-4 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2">
        {partner.map((p) => (
          <Link
            key={p.id}
            href={`/loyalty/promos/${p.id}`}
            className={`flex w-[158px] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] ${card}`}
          >
            <VoucherArt promo={p} className="aspect-[16/10] w-full" />
            <div className="p-3">
              <p className="truncate text-xs font-medium text-ink/50">{p.merchant}</p>
              <p className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-[#1A1D50] dark:text-ink">
                {p.title}
              </p>
            </div>
          </Link>
        ))}
        <span aria-hidden="true" className="w-1 shrink-0" />
      </div>

      {/* internal item vouchers: redeemable depends on tier */}
      <div className="mt-7 px-5">
        <h2 className={sectionTitle}>MOO Rewards</h2>
        <p className="mt-1 text-sm leading-snug text-ink/60">
          Vouchers for lenses, frames, and eye checks at Kacamatamoo. Some unlock at a higher level.
        </p>

        <div className="mt-4 space-y-3.5">
          {internal.map((p) => (
            <VoucherTicket key={p.id} promo={p} locked={!canRedeem(p, tier)} showAvailable />
          ))}
        </div>
      </div>
    </main>
  );
}
