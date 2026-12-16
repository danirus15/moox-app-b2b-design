import { Eye, Gift, Glasses, ScanEye } from "lucide-react";
import type { Promo } from "@/data/loyalty";

const icons = { eye: ScanEye, lens: Eye, frame: Glasses, gift: Gift };

/** Voucher visual: merchant photo, or a gradient with an icon for internal vouchers. */
export default function VoucherArt({ promo, className = "", iconClass = "h-10 w-10" }: { promo: Promo; className?: string; iconClass?: string }) {
  if (promo.img) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={promo.img} alt={promo.merchant} className={`bg-gradient-to-br object-cover ${promo.tint} ${className}`} />
    );
  }
  const Icon = icons[promo.icon ?? "eye"];
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-gradient-to-br text-white ${promo.tint} ${className}`}
    >
      <Icon className={iconClass} strokeWidth={1.8} />
    </div>
  );
}
