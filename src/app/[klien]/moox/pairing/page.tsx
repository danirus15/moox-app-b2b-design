"use client";

import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { useState } from "react";
import { LinkIcon, BagIcon } from "@/components/icons";
import MooxBackground from "@/components/MooxBackground";

type Perm = "bluetooth" | "location" | null;

export default function MooxPairingPage() {
  const router = useKlienRouter();
  const [perm, setPerm] = useState<Perm>(null);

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
          Connect Your MOOX
        </h1>
        <p className="mt-2 max-w-[20rem] text-center text-lg font-medium text-ink/60">
          Grant a few permissions so we can find your glasses.
        </p>

        <button
          type="button"
          onClick={() => setPerm("bluetooth")}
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

      {/* 1) Bluetooth permission */}
      {perm === "bluetooth" && (
        <PermissionSheet
          title="Turn on Bluetooth"
          message="MOO needs Bluetooth to find and connect to your glasses."
          icon={
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m7 7 10 10-5 5V2l5 5L7 17" />
            </svg>
          }
          onAllow={() => setPerm("location")}
          onClose={() => setPerm(null)}
        />
      )}

      {/* 2) Location permission */}
      {perm === "location" && (
        <PermissionSheet
          title="Allow Location Access"
          message="MOO uses your location to discover nearby MOOX glasses."
          icon={
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s-7-5.2-7-11a7 7 0 0 1 14 0c0 5.8-7 11-7 11Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          }
          onAllow={() => router.push("/moox/searching")}
          onClose={() => setPerm(null)}
        />
      )}
    </main>
  );
}

function PermissionSheet({
  title,
  message,
  icon,
  onAllow,
  onClose,
}: {
  title: string;
  message: string;
  icon: React.ReactNode;
  onAllow: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[402px] items-end p-2">
      {/* backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />

      {/* sheet */}
      <div className="animate-sheet-up relative w-full overflow-hidden rounded-[2.5rem] bg-card px-6 pb-8 pt-6 shadow-2xl">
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

        <div className="mt-4 flex justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--acc)]/10 text-[var(--acc)]">
            {icon}
          </span>
        </div>

        <h2 className="mt-5 text-center text-xl font-semibold text-ink">{title}</h2>
        <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
          {message}
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={onAllow}
            className="w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
          >
            Allow
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full py-4 text-md font-semibold text-ink/70"
          >
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}
