"use client";

import Link from "@/components/KlienLink";
import { ArrowRight, Star } from "lucide-react";
import { POINTS, type Tier } from "@/data/loyalty";
import { useLevel } from "@/lib/demoTier";
import MemberBarcode from "@/components/MemberBarcode";

/** Tier badge/card gradients, shared with the Profile level card. */
export const tierStyle = {
  Crew: "from-[#5b3a1f] to-[#c08a4c]",
  Club: "from-[#6b7280] to-[#d1d5db] text-[#1f2937]",
  Circle: "from-[#a16207] to-[#facc15] text-[#3b2a05]",
};

/* The loyalty card takes its colour from the member's tier: bronze (Crew), silver (Club),
   gold (Circle). Each gradient is deep enough to carry white text.
   Defined here rather than imported from LevelCard, which already imports tierStyle from this file. */
type CardSkin = {
  bg: string;
  /** Border colour for cards that have an outline (the Profile / My Level cards). */
  border: string;
  lip: string;
  text: string;
  muted: string;
  badge: string;
  outline: string;
  /** Turns the dark MOO wordmark white (dark cards) or black (light cards). */
  logo: string;
  stripes: string;
  control: string;
};

export const tierCard: Record<Tier, CardSkin> = {
  Crew: {
    bg: "from-[#3f2914] via-[#7a5128] to-[#c08a4c]",
    border: "border-[#8a5a2e]",
    lip: "shadow-[0_5px_0_#6b4422]",
    text: "text-white",
    muted: "text-white/85",
    badge: "bg-white/20 text-white",
    outline: "border-white/90 text-white hover:bg-white/10",
    logo: "brightness-0 invert",
    stripes: "opacity-[0.12] [background-image:repeating-linear-gradient(-45deg,#fff_0_1px,transparent_1px_7px)]",
    control: "bg-white/20 text-white hover:bg-white/30",
  },
  Club: {
    // Darker silver than the Club badge, so the white text keeps its contrast.
    bg: "from-[#3a4049] via-[#6b7280] to-[#a6adb8]",
    border: "border-[#8a93a3]",
    lip: "shadow-[0_5px_0_#4b5563]",
    text: "text-white",
    muted: "text-white/85",
    badge: "bg-white/20 text-white",
    outline: "border-white/90 text-white hover:bg-white/10",
    logo: "brightness-0 invert",
    stripes: "opacity-[0.12] [background-image:repeating-linear-gradient(-45deg,#fff_0_1px,transparent_1px_7px)]",
    control: "bg-white/20 text-white hover:bg-white/30",
  },
  Circle: {
    // Deeper gold than the Circle badge, so the white text keeps its contrast.
    bg: "from-[#4a3505] via-[#8c6a0c] to-[#c08f1f]",
    border: "border-[#b8891c]",
    lip: "shadow-[0_5px_0_#8a6610]",
    text: "text-white",
    muted: "text-white/85",
    badge: "bg-white/20 text-white",
    outline: "border-white/90 text-white hover:bg-white/10",
    logo: "brightness-0 invert",
    stripes: "opacity-[0.12] [background-image:repeating-linear-gradient(-45deg,#fff_0_1px,transparent_1px_7px)]",
    control: "bg-white/20 text-white hover:bg-white/30",
  },
};

/** MOO Loyalty Card (points + tier + redeem). Shared by Home and MOO Points. */
export default function LoyaltyCard({
  className = "",
  pointsHref,
}: {
  className?: string;
  /** Makes the points number a link (e.g. to /loyalty from Home). */
  pointsHref?: string;
}) {
  const points = POINTS.toLocaleString("id-ID");
  const { tier } = useLevel();
  const skin = tierCard[tier];

  return (
    <section
      className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br p-5 ${skin.bg} ${skin.text} ${skin.lip} ${className}`}
    >
      {/* diagonal pinstripes */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${skin.stripes}`} />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-moo.svg" alt="MOO" className={`h-6 w-auto ${skin.logo}`} />
          <p className={`mt-0.5 text-[13px] leading-none ${skin.muted}`}>Loyalty Card</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${skin.badge}`}>
            <Star className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
            {tier}
          </span>
          <MemberBarcode className={skin.control} />
        </div>
      </div>

      <div className="relative mt-5 flex items-end justify-between gap-3">
        {pointsHref ? (
          <Link href={pointsHref} className="text-[44px] font-medium leading-none tracking-tight">
            {points}
          </Link>
        ) : (
          <p className="text-[44px] font-medium leading-none tracking-tight">{points}</p>
        )}
        <Link
          href="/loyalty/promos"
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${skin.outline}`}
        >
          Redeem Points
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
