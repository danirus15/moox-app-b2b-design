"use client";

import { termsSections as sections } from "@/data/legal";
import PageHeader from "@/components/PageHeader";
import MooxBackground from "@/components/MooxBackground";

export default function TermsPage() {

  return (
    <main className="min-h-full relative isolate bg-[#f3fbfa] dark:bg-[#050d26] pb-16">
      <MooxBackground />
      <div className="px-5 pt-12">
        <PageHeader title="Terms & Policy" />

        <p className="mt-4 text-sm text-ink/55">Last updated 9 October 2026</p>

        <div className="mt-5 space-y-5 rounded-[28px] bg-white/50 p-5 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-base font-bold text-ink">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
