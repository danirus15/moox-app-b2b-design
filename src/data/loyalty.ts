export const POINTS = 82000;

/* ── Membership levels, driven by total spend (Rp) ── */
export type Tier = "Crew" | "Club" | "Circle";

/** Sample total spend for the signed-in member (Rp). TODO: from API. */
export const TOTAL_SPEND = 1150000;

/** Minimum total spend for each tier, lowest first. */
export const TIERS: { tier: Tier; min: number }[] = [
  { tier: "Crew", min: 0 }, //          Rp 0 – Rp 1.490.000
  { tier: "Club", min: 1500000 }, //    Rp 1.500.000 – Rp 2.900.000
  { tier: "Circle", min: 3000000 }, //  ≥ Rp 3.000.000
];

/** Points earned per tier, as % of spend after discount, before tax. */
export const EARN_RATE: Record<Tier, number> = { Crew: 2, Club: 7, Circle: 10 };

export type LevelInfo = {
  /** 1-based position of the tier (Crew = 1). */
  level: number;
  tier: Tier;
  /** 0 to 100, progress toward the next tier (100 at the top tier). */
  progress: number;
  /** Rupiah still needed for the next tier (0 at the top tier). */
  toNext: number;
  nextLevel: number | null;
  nextTier: Tier | null;
};

export function getLevel(spend: number = TOTAL_SPEND): LevelInfo {
  let idx = 0;
  for (let i = 0; i < TIERS.length; i++) if (spend >= TIERS[i].min) idx = i;
  const cur = TIERS[idx];
  const next = TIERS[idx + 1];
  if (!next) {
    return { level: idx + 1, tier: cur.tier, progress: 100, toNext: 0, nextLevel: null, nextTier: null };
  }
  return {
    level: idx + 1,
    tier: cur.tier,
    progress: Math.floor(((spend - cur.min) / (next.min - cur.min)) * 100),
    toNext: next.min - spend,
    nextLevel: idx + 2,
    nextTier: next.tier,
  };
}

export type Promo = {
  id: string;
  /** partner = merchant voucher (slider); internal = Kacamatamoo item voucher. */
  kind: "partner" | "internal";
  /** Merchant / brand name shown on the card. */
  merchant: string;
  /** What the user gets, e.g. "Discount Rp 10K". */
  title: string;
  category: string;
  points: number;
  desc: string;
  terms: string[];
  /** Merchant photo (public/img/voucher). Internal vouchers use `icon` on a gradient instead. */
  img?: string;
  icon?: "lens" | "frame" | "eye" | "gift";
  /** Small badge shown on the voucher, e.g. "Birthday". */
  label?: string;
  /** Birthday voucher: auto-added in the member's birthday month, valid until that month ends. */
  birthday?: boolean;
  /** Lowest membership tier that can redeem this voucher. */
  minTier: Tier;
  tint: string;
};

export const promoCategories = ["All", "Voucher", "Product", "Service", "Partner"];

export const promos: Promo[] = [
  {
    id: "PR-CHATIME-10K",
    kind: "partner",
    merchant: "Chatime",
    title: "Discount Rp 10K",
    category: "Partner",
    points: 1000,
    desc: "Get Rp 10.000 off any drink at participating Chatime outlets.",
    terms: [
      "Minimum purchase Rp 35.000.",
      "Valid for 14 days after redemption.",
      "One voucher per transaction.",
    ],
    img: "/img/voucher/chattime.png",
    tint: "from-[#5a1489] to-[#7b2cb3]",
    minTier: "Crew",
  },
  {
    id: "PR-SHIHLIN-15K",
    kind: "partner",
    merchant: "Shihlin Taiwan Street Snacks",
    title: "Discount Rp 15K",
    category: "Partner",
    points: 1500,
    desc: "Enjoy Rp 15.000 off your order at participating Shihlin outlets.",
    terms: [
      "Minimum purchase Rp 50.000.",
      "Valid for 14 days after redemption.",
      "Dine-in and take-away only.",
    ],
    img: "/img/voucher/shilin.png",
    tint: "from-[#b3121b] to-[#e0402a]",
    minTier: "Crew",
  },
  {
    id: "PR-MLBB-86",
    kind: "partner",
    merchant: "Mobile Legends: Bang Bang",
    title: "86 Diamonds",
    category: "Partner",
    points: 2500,
    desc: "Top up 86 Diamonds to your Mobile Legends account.",
    terms: [
      "Enter your User ID and Zone ID when redeeming.",
      "Diamonds are delivered within 1x24 hours.",
      "Non-refundable once redeemed.",
    ],
    img: "/img/voucher/mlbb.webp",
    tint: "from-[#2a4f8f] to-[#6fb5e8]",
    minTier: "Crew",
  },
  {
    id: "PR-VIDIO-30D",
    kind: "partner",
    merchant: "Vidio",
    title: "Vidio Premier 30 Days",
    category: "Partner",
    points: 3000,
    desc: "Stream movies, series, and live sports with a 30-day Vidio Premier subscription.",
    terms: [
      "Redeem the code in the Vidio app or website.",
      "Code valid for 30 days after redemption.",
      "For new and existing Vidio accounts.",
    ],
    img: "/img/voucher/vidio.webp",
    tint: "from-[#c8102e] to-[#ee2a4a]",
    minTier: "Crew",
  },
  // ── Birthday voucher (auto-added in the member's birthday month) ──
  {
    id: "PR-BIRTHDAY-20",
    kind: "internal",
    merchant: "Kacamatamoo",
    title: "20% Birthday Discount",
    category: "Voucher",
    points: 0,
    desc: "Happy birthday! Enjoy 20% off your frame and lens purchase this month.",
    terms: [
      "Discount 20%, maximum Rp 200.000.",
      "Minimum purchase Rp 500.000 (frame + lens).",
      "Added to your account automatically in your birthday month.",
      "Valid until the last day of your birthday month.",
      "One birthday voucher per member per year.",
    ],
    icon: "gift",
    tint: "from-[#e8487f] to-[#f59e0b]",
    minTier: "Crew",
    label: "Birthday",
    birthday: true,
  },
  // ── Internal (Kacamatamoo) item vouchers ──
  {
    id: "PR-FREE-EYECHECK",
    kind: "internal",
    merchant: "Kacamatamoo",
    title: "Free Eye Check",
    category: "Service",
    points: 0,
    desc: "A free eye examination by our optometrist at any Kacamatamoo store.",
    terms: ["Book a slot in the app after redeeming.", "Valid for 60 days after redemption.", "One voucher per member."],
    icon: "eye",
    tint: "from-[#16b0b8] to-[#1b6fd6]",
    minTier: "Crew",
  },
  {
    id: "PR-LENS-100K",
    kind: "internal",
    merchant: "Kacamatamoo",
    title: "Rp 100K Off Lenses",
    category: "Product",
    points: 0,
    desc: "Get Rp 100.000 off any prescription or blue-light lens.",
    terms: ["Minimum lens purchase Rp 500.000.", "Valid for 30 days after redemption.", "In-store and MOO Shop."],
    icon: "lens",
    tint: "from-[#1b6fd6] to-[#16c0c6]",
    minTier: "Crew",
  },
  {
    id: "PR-FRAME-250K",
    kind: "internal",
    merchant: "Kacamatamoo",
    title: "Rp 250K Off Frames",
    category: "Product",
    points: 0,
    desc: "Save Rp 250.000 on any MOO frame or smart glasses.",
    terms: ["Minimum purchase Rp 1.500.000.", "Valid for 30 days after redemption.", "Cannot be combined with other promos."],
    icon: "frame",
    tint: "from-[#4b5563] to-[#9ca3af]",
    minTier: "Club",
  },
  {
    id: "PR-LENS-30",
    kind: "internal",
    merchant: "Kacamatamoo",
    title: "30% Off Premium Lenses",
    category: "Product",
    points: 0,
    desc: "Enjoy 30% off premium lenses, including progressive and photochromic.",
    terms: ["Maximum discount Rp 750.000.", "Valid for 30 days after redemption.", "In-store only."],
    icon: "lens",
    tint: "from-[#a16207] to-[#facc15]",
    minTier: "Circle",
  },
];

export type PointTxType = "earned" | "redeemed";

export type PointTx = {
  id: string;
  type: PointTxType;
  title: string;
  date: string;
  points: number; // + earned, - redeemed
  detail: string;
  code?: string; // redemption code (redeemed only)
};

export const pointTransactions: PointTx[] = [
  {
    id: "PT-20261005-01",
    type: "redeemed",
    title: "Free Lens Cleaning Kit",
    date: "5 October 2026",
    points: -30,
    detail: "Redeemed for a free lens cleaning kit. Pick up at your chosen store.",
    code: "MOO-7KQP2M9X",
  },
  {
    id: "PT-20260920-02",
    type: "earned",
    title: "Eye Check Booking",
    date: "20 September 2026",
    points: 20,
    detail: "Earned from completing an eye check booking at Kacamatamoo Bandung.",
  },
  {
    id: "PT-20260901-03",
    type: "redeemed",
    title: "Partner Coffee Voucher",
    date: "1 September 2026",
    points: -25,
    detail: "Redeemed for a partner coffee voucher.",
    code: "MOO-3B8WR5TN",
  },
  {
    id: "PT-20260512-04",
    type: "earned",
    title: "Purchase — MOO Axela",
    date: "12 May 2026",
    points: 75,
    detail: "Earned from purchasing MOO Axela smart glasses.",
  },
  {
    id: "PT-20260115-05",
    type: "earned",
    title: "Welcome Bonus",
    date: "15 January 2026",
    points: 80,
    detail: "Welcome bonus for joining MOO.",
  },
];

const TIER_RANK: Record<Tier, number> = { Crew: 0, Club: 1, Circle: 2 };

/** Whether a member of `tier` can redeem `promo`. */
export function canRedeem(promo: Promo, tier: Tier = getLevel().tier): boolean {
  return TIER_RANK[tier] >= TIER_RANK[promo.minTier];
}

export function getPromo(id: string): Promo | undefined {
  return promos.find((p) => p.id === id);
}

export function getPointTx(id: string): PointTx | undefined {
  return pointTransactions.find((t) => t.id === id);
}

/** Vouchers the member can see right now (the birthday voucher only in their birthday month). */
export function visiblePromos(birthdayMonth: boolean): Promo[] {
  return promos.filter((p) => !p.birthday || birthdayMonth);
}
