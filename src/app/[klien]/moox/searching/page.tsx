"use client";

import { useKlienRouter } from "@/lib/client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MooxIcon } from "@/components/icons";
import DeviceFoundSheet from "@/components/DeviceFoundSheet";
import MooxBackground from "@/components/MooxBackground";
import BackButton from "@/components/BackButton";

type Status = "searching" | "found" | "notfound";

export default function MooxSearchingPage() {
  const router = useKlienRouter();
  const [status, setStatus] = useState<Status>("searching");
  const willFind = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startSearch = useCallback(() => {
    setStatus("searching");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setStatus(willFind.current ? "found" : "notfound");
    }, 2000);
  }, []);

  useEffect(() => {
    willFind.current =
      new URLSearchParams(window.location.search).get("result") !== "notfound";
    startSearch();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [startSearch]);

  const retry = () => {
    willFind.current = true; // a retry finds the device
    startSearch();
  };

  return (
    <main className="relative min-h-full overflow-hidden isolate bg-[var(--pg)] dark:bg-[#050d26]">
      <MooxBackground />
      {/* header */}
      <div className="relative px-6 pt-12">
        <BackButton fallback="/moox/connect" />

        <h1 className="mt-6 text-4xl font-normal text-ink">
          Searching
          <br />
          for MOOX
        </h1>
        <p className="mt-4 text-lg text-ink/60">
          Make sure the device is powered on and in pairing mode
        </p>
      </div>

      {/* sonar ripples emanating from the disc */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2"
      >
        {status === "searching" && (
          <>
            <Ripple delay={0} />
            <Ripple delay={0.8} />
            <Ripple delay={1.6} />
          </>
        )}
      </div>

      {/* center breathing disc */}
      <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2">
        <MooxIcon className="h-44 w-44 animate-mx-breathe drop-shadow-[0_0_24px_rgb(var(--acc-rgb)_/_0.55)]" />
      </div>

      {/* Device Found bottom sheet */}
      {status === "found" && (
        <DeviceFoundSheet onConnect={() => router.push("/moox/connected")} />
      )}

      {/* Device Not Found bottom sheet */}
      {status === "notfound" && (
        <div className="absolute inset-x-0 bottom-0 z-50 p-2">
          <div className="animate-sheet-up relative w-full rounded-4xl bg-card px-4 pb-10 pt-6 shadow-[0_-10px_40px_rgba(0,0,0,0.18)]">
            <h2 className="pl-2 text-2xl font-semibold text-ink">No MOOX Found</h2>
            <div className="mt-4 flex flex-col items-center text-center">
              <img
                src="/img/kacamata-axela.png"
                alt=""
                className="h-auto w-44 opacity-40 grayscale"
              />
              <p className="mt-3 max-w-[20rem] text-base font-medium text-ink/70">
                Pastikan perangkat menyala dan dalam mode pairing, lalu coba
                lagi.
              </p>

              <button
                type="button"
                onClick={retry}
                className="mt-6 w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Ripple({ delay }: { delay: number }) {
  return (
    <span
      className="animate-mx-ripple absolute left-1/2 top-1/2 h-[200px] w-[200px] rounded-full border-2 border-[var(--acc2)]/25"
      style={{
        translate: "-50% -50%",
        animationDelay: `${delay}s`,
        background:
          "radial-gradient(circle, rgb(var(--acc-rgb) / 0.18), rgb(var(--acc-rgb) / 0) 68%)",
      }}
    />
  );
}
