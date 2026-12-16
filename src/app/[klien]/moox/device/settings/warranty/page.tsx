"use client";

import MooxBackground from "@/components/MooxBackground";
import PageHeader from "@/components/PageHeader";

export default function WarrantyPage() {

  return (
    <main className="flex h-full flex-col relative isolate bg-[var(--pg)] dark:bg-[#050d26]">
      <MooxBackground />
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-12">
        <PageHeader title="Warranty Period" />

        <div className="mt-5 rounded-[28px] bg-white/50 p-5 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-ink">Expires on</span>
            <span className="text-base font-medium text-ink/40">7 July 2027</span>
          </div>

          <div className="my-4 border-t border-line" />

          <p className="text-base text-ink/80">
            The warranty covers certain damages according to the terms.
          </p>
          <p className="mt-4 text-base text-ink/80">
            Modification, misuse, or damage from improper use may void the
            warranty.
          </p>

          <button
            type="button"
            className="mt-4 text-base font-medium text-[var(--acc)]"
          >
            Learn more
          </button>
        </div>
      </div>
    </main>
  );
}
