"use client";

import { useState } from "react";
import { ChevronRightIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import MooxBackground from "@/components/MooxBackground";

type Faq = { q: string; a: string };

const faqs: Faq[] = [
  {
    q: "What is MOO?",
    a: "MOO is a pair of smart glasses that blends elegant style, real-time navigation, and an AI assistant right behind your lenses.",
  },
  {
    q: "How do I connect the glasses to the app?",
    a: "Turn on Bluetooth and Wi-Fi on your phone, power on your MOO device until the indicator light blinks, then open the MOO menu in the app and follow the pairing steps.",
  },
  {
    q: "How long does the battery last?",
    a: "Under normal use, the MOO battery lasts around 4–6 hours and fully charges in about 1.5 hours.",
  },
  {
    q: "Can the lenses be replaced with my prescription?",
    a: "Yes. MOO supports prescription lenses. You can order lenses to match your eyes through the Shop menu or at your nearest Kacamatamoo store.",
  },
  {
    q: "Is MOO water resistant?",
    a: "MOO is resistant to water splashes and sweat (IPX4), but it isn't recommended for swimming or exposure to heavy water.",
  },
  {
    q: "How do I claim the warranty?",
    a: "You can claim the warranty via Profile → Purchase History, or by bringing the device along with proof of purchase to an official Kacamatamoo store.",
  },
];

export default function FaqsPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <main className="min-h-full relative isolate bg-[#f3fbfa] dark:bg-[#050d26] pb-24">
      <MooxBackground />
      <div className="px-5 pt-12">
        <PageHeader title="FAQ" />

        <p className="mt-4 text-sm text-ink/55">
          Frequently asked questions about MOO.
        </p>

        <div className="mt-5 space-y-4">
          {faqs.map((f, i) => {
            const expanded = open === i;
            return (
              <div key={i} className="overflow-hidden rounded-[28px] bg-white/50 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : i)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span className="text-base font-semibold text-[#1A1D50] dark:text-ink">{f.q}</span>
                  <ChevronRightIcon
                    className={`h-5 w-5 shrink-0 text-ink/40 transition-transform ${
                      expanded ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="mx-5 border-t border-line pb-5 pt-3 text-sm leading-relaxed text-ink/65">{f.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
