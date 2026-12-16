"use client";

import Image from "next/image";
import { useKlienRouter } from "@/lib/client";
import MooxBackground from "@/components/MooxBackground";
import BackButton from "@/components/BackButton";

export default function MooxConnectedPage() {
  const router = useKlienRouter();

  return (
    <main className="relative flex min-h-full flex-col overflow-hidden isolate bg-[var(--pg)] dark:bg-[#050d26]">
      <MooxBackground />
      {/* concentric background rings */}
      {/* <div aria-hidden className="pointer-events-none absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2">
        <Ring size={820} />
        <Ring size={560} /
      </div> */}

      {/* header */}
      <div className="relative px-6 pt-12">
        <BackButton fallback="/moox/searching" />

        <h1 className="mt-6 text-4xl font-normal text-ink">
          MOOX Connected
        </h1>
      </div>

      {/* centered success block */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative mt-0 flex w-full justify-center">
          {/* soft MOOX-green glow behind the glasses */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#1fc4bf_0%,#6fdcd6_45%,transparent_100%)] opacity-90 blur-2xl dark:bg-[radial-gradient(closest-side,var(--acc2)_0%,var(--acc)_50%,transparent_100%)] dark:opacity-60" />
          <img src="/img/kacamata-axela.png" alt="Moox logo" width={120} height={120} className="relative h-40 w-auto drop-shadow-[0_18px_26px_rgba(0,0,0,0.18)]" />
        </div>
        <h2 className="mt-8 text-2xl font-semibold text-ink">
          MOO Axela Connected
        </h2>
        <p className="mt-2 max-w-[22rem] text-center text-md text-ink/60">
          Moox is connected and ready to use. Continue to start exploring with
          Moox.
        </p>

        <button
          type="button"
          onClick={() => router.push("/moox/device")}
          className="mt-8 w-full max-w-[22rem] rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-xl font-semibold text-white shadow-lg"
        >
          Get Started
        </button>
      </div>
    </main>
  );
}

function Ring({ size }: { size: number }) {
  return (
    <div
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/15"
      style={{ width: size, height: size }}
    />
  );
}
