"use client";

import Image from "next/image";
import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { useState } from "react";
import { MooxWordmark } from "@/components/Wordmark";
import { LinkIcon, BagIcon } from "@/components/icons";
import MooxBackground from "@/components/MooxBackground";

const steps = [
  "Turn on Bluetooth and Wi-Fi on your mobile phone.",
  "Power on your MOOX device until the indicator light blinks.",
  "If it doesn't blink, charge your MOOX device and try again.",
  "If it blinks, continue to connect your MOOX device.",
];

export default function MooxConnectPage() {
  const router = useKlienRouter();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <main className="relative min-h-full overflow-hidden isolate bg-[var(--pg)] dark:bg-[#050d26] pb-36">
      <MooxBackground />
      <div className="flex min-h-full flex-col items-center px-6 pt-14">
        {/* white moox logo */}
        <img
          src="/img/logo-moox-color.svg"
          alt="Moox logo"
          className="h-10 w-auto dark:brightness-0 dark:invert"
        />

        {/* glasses hero */}
        <div className="mt-20 flex w-full justify-center">
          <img
            src="/img/kacamata-axela.png"
            alt="Moox glasses"
            className="w-72 drop-shadow-[0_22px_35px_rgba(0,0,0,0.18)]"
          />
        </div>

        <h1 className="mt-8 text-center text-3xl font-bold text-ink">
          No MOOX Glasses Found
        </h1>
        <p className="mt-2 max-w-[20rem] text-center text-lg font-medium text-ink/60">
          It looks like you haven&rsquo;t paired your glasses yet.
        </p>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-8 py-4 text-lg font-semibold text-white shadow-[0_8px_20px_-8px_rgb(var(--acc-rgb)_/_0.8)]"
        >
          <LinkIcon className="h-5 w-5" />
          Click Here to Connect
        </button>

        <p className="mt-5 text-lg font-medium text-ink/50">or</p>

        <Link
          href="/shop"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10"
        >
          <BagIcon className="h-5 w-5" />
          Buy Moox Glasses
        </Link>
      </div>

      {sheetOpen && (
        <PairingSheet
          onClose={() => setSheetOpen(false)}
          onContinue={() => router.push("/moox/searching")}
        />
      )}
    </main>
  );
}

function PairingSheet({
  onClose,
  onContinue,
}: {
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-end p-2">
      {/* backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />

      {/* sheet */}
      <div className="animate-sheet-up relative w-full rounded-[2.5rem] bg-card px-6 pb-8 pt-6 shadow-2xl overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="mt-4 flex justify-center relative">
          <img src="/img/kacamata-axela.png" alt="Moox logo" width={120} height={120} className="h-30 w-auto z-2" />
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] h-32 w-full rounded-full blur-2xl dark:opacity-100 opacity-0"></div>
        </div>

        <h2 className="mt-6 text-center text-xl font-semibold text-ink">
          Prepare your MOOX device
        </h2>

        <ol className="mt-5 space-y-3">
          {steps.map((text, i) => (
            <li key={i} className="flex gap-2 text-md font-medium leading-snug text-ink/90">
              <span className="shrink-0 tabular-nums">{i + 1}.</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={onContinue}
          className="mt-8 w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-xl font-semibold text-white shadow-lg"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
