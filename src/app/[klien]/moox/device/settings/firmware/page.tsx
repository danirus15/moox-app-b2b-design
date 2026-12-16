"use client";

import { useKlienRouter } from "@/lib/client";
import MooxBackground from "@/components/MooxBackground";
import PageHeader from "@/components/PageHeader";

const changes = [
  "Video lebih optimal di kondisi minim cahaya",
  "Audio lebih jernih dan stabil",
  "Sinkronisasi media lebih cepat",
  "Perbaikan bug dan peningkatan performa perangkat",
];

export default function FirmwarePage() {
  const router = useKlienRouter();

  return (
    <main className="flex h-full flex-col relative isolate bg-[var(--pg)] dark:bg-[#050d26]">
      <MooxBackground />
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-12">
        <PageHeader title="Firmware" />


        <div className="mt-5 rounded-[28px] bg-white/50 p-5 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-ink">1.00.05</span>
            <span className="text-base font-medium text-ink/40">
              Versi terbaru tersedia
            </span>
          </div>

          <div className="my-4 border-t border-line" />

          <h2 className="text-lg font-bold text-ink">Versi baru tersedia</h2>
          <p className="text-lg text-ink">1.01.00</p>

          <p className="mt-4 text-base text-ink/80">
            Nikmati pengalaman merekam yang lebih lancar dengan pembaruan
            terbaru.
          </p>

          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-base text-ink/80 marker:text-ink/50">
            {changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* update */}
      <div className="px-5 pb-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg disabled:opacity-50"
        >
          Update
        </button>
      </div>
    </main>
  );
}
