"use client";

import { useEffect, useState } from "react";
import ClientLogo from "@/components/ClientLogo";
import { useKlienRouter } from "@/lib/client";

/**
 * Moox splash: full-screen artwork (public/splash-screen.png, logo baked in).
 * Shows for ~2s, then fades out into `next` (the Welcome screen by default). Tap anywhere to skip.
 */
const HOLD_MS = 2000; // splash visible
const FADE_MS = 500; // fade-out before navigating

export default function MooxSplash({
  next = "/onboarding/login",
  showClient = false,
}: {
  next?: string;
  /** Tampilkan logo klien di bawah artwork (splash di dalam /[klien]) */
  showClient?: boolean;
}) {
  const router = useKlienRouter();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    // Di papan preview splash harus diam, bukan pindah sendiri ke Welcome.
    if (new URLSearchParams(window.location.search).has("preview")) return;
    const t1 = setTimeout(() => setLeaving(true), HOLD_MS);
    const t2 = setTimeout(() => router.replace(next), HOLD_MS + FADE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [router, next]);

  return (
    <main
      onClick={() => router.replace(next)}
      className={`relative h-full min-h-full cursor-pointer overflow-hidden bg-[#00c8d8] transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/splash-screen.png"
        alt="MOOX"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {showClient && (
        // alas putih supaya semua warna logo tetap terbaca di atas artwork
        <div className="absolute inset-x-0 bottom-[12%] flex justify-center">
          <div className="flex h-[72px] items-center rounded-[24px] bg-white px-7 shadow-[0_16px_36px_-14px_rgba(0,40,60,0.55)]">
            <ClientLogo plain />
          </div>
        </div>
      )}
    </main>
  );
}
