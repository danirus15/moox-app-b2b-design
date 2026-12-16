"use client";

import { useState } from "react";
import Link from "@/components/KlienLink";
import { Cake, X } from "lucide-react";
import { birthdayVoucherEnd, isBirthdayMonth } from "@/data/member";

/** In-app notice shown in the member's birthday month: the birthday voucher has been added. */
export default function BirthdayNotice() {
  const [hidden, setHidden] = useState(false);
  if (hidden || !isBirthdayMonth()) return null;

  return (
    <div className="relative mt-6 overflow-hidden rounded-[20px] bg-gradient-to-r from-[#e8487f] to-[#f59e0b] p-4 pr-10 text-white shadow-[0_8px_20px_rgba(232,72,127,0.3)]">
      <Link href="/loyalty/promos/PR-BIRTHDAY-20" className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20">
          <Cake className="h-6 w-6" />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-bold leading-tight">Happy birthday month!</span>
          <span className="mt-0.5 block text-xs leading-snug text-white/90">
            Your 20% birthday voucher is in your account. Valid until {birthdayVoucherEnd()}.
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label="Dismiss"
        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/15"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
