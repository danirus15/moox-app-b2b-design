"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ScanBarcode, X } from "lucide-react";
import Barcode from "@/components/Barcode";
import { MEMBER, formatMemberId } from "@/data/member";
import { useLevel } from "@/lib/demoTier";

/** Barcode button on the loyalty card; opens the member barcode large, for the cashier to scan. */
export default function MemberBarcode({ className = "bg-white/20 text-white hover:bg-white/30" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const { tier } = useLevel();

  // Close with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Show member barcode"
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full backdrop-blur transition ${className}`}
      >
        <ScanBarcode className="h-5 w-5" />
      </button>

      {/* portal: the card clips overflow, which would trap a fixed modal inside it */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 mx-auto flex max-w-[402px] items-center justify-center p-5">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="member-barcode-title"
              className="animate-sheet-up relative w-full overflow-hidden rounded-[28px] bg-white shadow-2xl"
            >
              {/* header strip in the loyalty card colours */}
              <div className="flex items-center justify-between bg-gradient-to-br from-[#1d3a8a] via-[#1f5ba8] to-[#1bc6d2] px-5 py-4 text-white">
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/img/logo-moo.svg" alt="MOO" className="h-5 w-auto brightness-0 invert" />
                  <p id="member-barcode-title" className="mt-0.5 text-xs text-white/90">
                    Member Card &middot; {tier}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* always black on white so scanners can read it, even in dark mode */}
              <div className="px-6 pb-6 pt-7 text-center">
                <Barcode value={MEMBER.memberId} className="h-28 w-full text-black" />
                <p className="mt-3 font-mono text-lg font-semibold tracking-[0.2em] text-black">
                  {formatMemberId()}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1A1D50]">{MEMBER.name}</p>
                <p className="mx-auto mt-4 max-w-[17rem] text-[13px] leading-snug text-neutral-500">
                  Show this barcode to the cashier to earn points or use your vouchers. Turn up your screen
                  brightness if it doesn&rsquo;t scan.
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
