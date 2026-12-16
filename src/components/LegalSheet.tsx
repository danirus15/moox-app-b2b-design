"use client";

import { useEffect, useState } from "react";
import { LEGAL_UPDATED, privacySections, termsSections } from "@/data/legal";

export type LegalDoc = "terms" | "privacy";

const DOCS: Record<LegalDoc, { label: string; title: string; sections: typeof termsSections }> = {
  terms: { label: "Terms", title: "Terms of Service", sections: termsSections },
  privacy: { label: "Privacy", title: "Privacy Policy", sections: privacySections },
};

/** Dark bottom sheet showing the Terms of Service or Privacy Policy. */
export default function LegalSheet({
  doc,
  onClose,
}: {
  /** Which document to show; null keeps the sheet closed. */
  doc: LegalDoc | null;
  onClose: () => void;
}) {
  const [active, setActive] = useState<LegalDoc>("terms");
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [prevDoc, setPrevDoc] = useState<LegalDoc | null>(null);

  // Sync with the `doc` prop during render (React's recommended pattern).
  if (doc !== prevDoc) {
    setPrevDoc(doc);
    if (doc) {
      setActive(doc);
      setMounted(true);
      setVisible(true);
    } else {
      setVisible(false);
    }
  }

  // Unmount after the slide-out finishes.
  useEffect(() => {
    if (doc) return;
    const t = setTimeout(() => setMounted(false), 320);
    return () => clearTimeout(t);
  }, [doc]);

  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doc, onClose]);

  if (!mounted) return null;
  const current = DOCS[active];

  return (
    <div className="fixed inset-x-0 inset-y-0 z-50 mx-auto w-full max-w-[402px] overflow-hidden" role="dialog" aria-modal="true" aria-label={current.title}>
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 ${visible ? "animate-fade-in" : "opacity-0 transition-opacity duration-300"}`}
      />

      {/* Sheet */}
      <div
        className={`absolute inset-x-0 bottom-0 flex max-h-[85%] flex-col rounded-t-[32px] bg-white text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.18)] dark:bg-[#0c1a3a] will-change-transform ${
          visible ? "animate-sheet-up" : "translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.4,0,1,1)]"
        }`}
      >
        {/* Grabber */}
        <div className="flex justify-center pt-3">
          <span className="h-1.5 w-10 rounded-full bg-black/10 dark:bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-4">
          <h2 className="text-[22px] font-semibold tracking-tight">{current.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 transition hover:bg-black/10 dark:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Segmented switch */}
        <div className="mx-6 mt-4 flex rounded-full bg-black/5 p-1 dark:bg-white/10">
          {(Object.keys(DOCS) as LegalDoc[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setActive(k)}
              className={`flex-1 rounded-full py-2 text-[13px] font-semibold transition ${active === k ? "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] text-white" : "text-ink/60 hover:text-ink"}`}
            >
              {DOCS[k].label}
            </button>
          ))}
        </div>

        <p className="px-6 pt-4 text-[12px] text-ink/40">Last updated {LEGAL_UPDATED}</p>

        {/* Content */}
        <div className="no-scrollbar mt-3 flex-1 space-y-5 overflow-y-auto px-6 pb-10">
          {current.sections.map((s) => (
            <section key={s.title}>
              <h3 className="text-[15px] font-semibold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink/60">{s.body}</p>
            </section>
          ))}
        </div>

      </div>
    </div>
  );
}
