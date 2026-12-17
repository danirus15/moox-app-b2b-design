"use client";

import { useState } from "react";
import { Check, MessagesSquare, RotateCcw } from "lucide-react";
import Link from "@/components/KlienLink";
import LensScene from "@/components/LensScene";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";
import PageHeader from "@/components/PageHeader";
import type { Feature, Tone } from "@/data/roles";

/** Warna sorotan di lensa: terang, karena latarnya selalu gelap. */
const HL: Record<Tone, string> = { acc: "#4fe0cc", ok: "#5ee08a", warn: "#ffc857", bad: "#ff8a80" };

/** Satu skenario AI: yang terlihat dan terdengar lewat kacamata, data yang dibaca, lalu satu tindakan. */
export default function FeatureScreen({ roleSlug, roleName, ai, feature }: { roleSlug: string; roleName: string; ai: string; feature: Feature }) {
  const [done, setDone] = useState(false);
  const hl = HL[done ? "ok" : feature.tone];

  return (
    <main className={`${mooxPageBg} min-h-full px-5 pb-10 pt-12`}>
      <MooxBackground />
      <PageHeader title={feature.name} fallback={`/role/${roleSlug}`} />

      {/* pandangan lewat lensa */}
      <section aria-label="Tampilan lensa" className="mt-5 overflow-hidden rounded-[32px] bg-[radial-gradient(120%_90%_at_50%_20%,#24414a_0%,#12242c_55%,#0a161c_100%)] text-white shadow-[0_18px_40px_-20px_rgba(10,22,28,0.8)]">
        <div className="flex items-center justify-between px-5 pt-4 text-[12px] font-medium text-white/80">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#ff5a5f]" />
            Tampilan lensa MOO Axela
          </span>
          <span>80%</span>
        </div>
        <div className="aspect-[6/5] w-full px-2">
          <LensScene scene={feature.scene} hl={hl} />
        </div>
        <div className="m-3 mt-0 flex items-start gap-3 rounded-[22px] bg-white/10 p-4" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/icon-ai.webp" alt="" className="h-9 w-9 shrink-0" />
          <p className="text-[15px] font-medium leading-snug" style={{ color: done ? hl : undefined }}>
            {done ? `${feature.action.done}.` : feature.say}
          </p>
        </div>
      </section>

      {/* data yang dibaca AI */}
      <dl className="mt-4 rounded-[24px] bg-white px-5 py-2 shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)] ring-1 ring-black/[0.04] dark:bg-white/10">
        {feature.facts.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 border-b border-ink/[0.07] py-2.5 last:border-0">
            <dt className="shrink-0 text-[13px] text-ink/60">{k}</dt>
            <dd className="text-right text-[14px] font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <button
        type="button"
        onClick={() => setDone((d) => !d)}
        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-semibold transition active:scale-[0.99] ${
          done ? "bg-white text-ink ring-1 ring-black/5 dark:bg-white/10" : "bg-[var(--acc)] text-white"
        }`}
      >
        {done ? <RotateCcw className="h-4 w-4" /> : <Check className="h-5 w-5" />}
        {done ? "Ulangi skenario" : feature.action.label}
      </button>
      <Link href={`/role/${roleSlug}/ai`} className="mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14px] font-semibold text-[var(--acc)]">
        <MessagesSquare className="h-4 w-4" />
        Tanya {ai}
      </Link>
      <p className="text-center text-[12px] text-ink/55">Dipakai oleh {roleName}</p>
    </main>
  );
}
