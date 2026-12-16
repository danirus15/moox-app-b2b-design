import Link from "@/components/KlienLink";
import { Cake, Check, Lock, Tag } from "lucide-react";
import VoucherArt from "@/components/VoucherArt";
import type { Promo } from "@/data/loyalty";
import { birthdayVoucherEnd } from "@/data/member";

const fmt = (n: number) => n.toLocaleString("id-ID");

/** Validity line: a fixed end date for birthday vouchers, else the "Valid for N days ..." term. */
export function promoValidity(p: Promo) {
  if (p.birthday) return `Valid until ${birthdayVoucherEnd()}`;
  return p.terms.find((t) => /^valid for/i.test(t))?.replace(/\.$/, "");
}

const labelStyle: Record<string, string> = {
  Birthday: "bg-gradient-to-r from-[#e8487f] to-[#f59e0b] text-white",
};

/** Small badge on a voucher, e.g. "Birthday". */
export function PromoLabel({ label, className = "" }: { label: string; className?: string }) {
  const Icon = label === "Birthday" ? Cake : Tag;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        labelStyle[label] ?? "bg-[#1b6fd6]/10 text-[#1b6fd6]"
      } ${className}`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} /> {label}
    </span>
  );
}

// Notch colour = page background, so the ticket looks punched out.
const notch = "absolute left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#cde8f8] dark:bg-page";

/** Ticket-style voucher: logo on the left, dashed perforation, details on the right. */
export default function VoucherTicket({
  promo,
  locked = false,
  isNew = false,
  showAvailable = false,
}: {
  promo: Promo;
  /** Shown greyed with a lock when the member hasn't reached this voucher's tier. */
  locked?: boolean;
  /** Highlights vouchers first unlocked at the selected level. */
  isNew?: boolean;
  /** Show a green "Available to redeem" status instead of the price when not locked. */
  showAvailable?: boolean;
}) {
  const valid = promoValidity(promo);

  return (
    <Link
      href={`/loyalty/promos/${promo.id}`}
      className="flex rounded-2xl bg-white shadow-[0_4px_14px_rgba(26,29,80,0.08)] transition active:scale-[0.99] dark:bg-card"
    >
      {/* logo */}
      <div className="flex w-[92px] shrink-0 items-center justify-center p-3">
        <VoucherArt
          promo={promo}
          className={`h-16 w-16 rounded-xl ${locked ? "opacity-50 grayscale" : ""}`}
          iconClass="h-8 w-8"
        />
      </div>

      {/* perforation */}
      <div className="relative w-0">
        <span className={`${notch} -top-2`} />
        <span className="absolute inset-y-3 left-0 border-l-2 border-dashed border-[#1A1D50]/20 dark:border-white/20" />
        <span className={`${notch} -bottom-2`} />
      </div>

      {/* details */}
      <div className="min-w-0 flex-1 py-3 pl-4 pr-3">
        <div className="flex items-center gap-2">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-ink/50">{promo.merchant}</p>
          {promo.label && <PromoLabel label={promo.label} />}
          {isNew && (
            <span className="shrink-0 rounded-full bg-[#17a93a]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#17a93a]">
              NEW
            </span>
          )}
        </div>
        <p
          className={`mt-0.5 text-lg font-bold leading-tight ${
            locked ? "text-[#1A1D50]/45 dark:text-ink/45" : "text-[#1A1D50] dark:text-ink"
          }`}
        >
          {promo.title}
        </p>
        <p className="mt-1 whitespace-nowrap text-xs">
          {locked ? (
            <span className="inline-flex items-center gap-1 font-semibold text-ink/55">
              <Lock className="h-3 w-3" strokeWidth={2.5} /> Reach {promo.minTier} to redeem
            </span>
          ) : showAvailable ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[#17a93a]">
              <Check className="h-3 w-3" strokeWidth={3} /> Available to redeem
            </span>
          ) : (
            <span className="font-semibold text-[#1b6fd6] dark:text-[#01D3E6]">
              {promo.points > 0 ? `${fmt(promo.points)} pts` : "Free"}
            </span>
          )}
        </p>
        {valid && (
          <p
            className={`mt-0.5 truncate text-[11px] ${
              promo.birthday ? "font-semibold text-[#d1386f] dark:text-[#f58cb0]" : "text-ink/45"
            }`}
          >
            {valid}
          </p>
        )}
      </div>
    </Link>
  );
}
