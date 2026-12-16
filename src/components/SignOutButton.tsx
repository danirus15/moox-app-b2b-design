"use client";

import { useState } from "react";
import { useKlienRouter } from "@/lib/client";

export default function SignOutButton() {
  const router = useKlienRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-1.5 text-left transition hover:bg-red-50 dark:hover:bg-white/5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e03030]/10 text-[#e03030]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </span>
        <span className="text-[15px] font-semibold text-[#e03030]">Sign out</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 mx-auto flex max-w-[402px] items-end p-2">
          {/* backdrop */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* sheet */}
          <div className="animate-sheet-up relative w-full overflow-hidden rounded-[2.5rem] bg-card px-6 pb-8 pt-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>

            <div className="mt-4 flex justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e03030]/10 text-[#e03030]">
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </span>
            </div>

            <h2 className="mt-5 text-center text-xl font-semibold text-ink">Sign out?</h2>
            <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
              You&rsquo;ll need to sign in again to use the app.
            </p>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  router.replace("/onboarding/login");
                }}
                className="w-full rounded-full bg-[#e03030] py-4 text-lg font-semibold text-white shadow-lg"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full rounded-full py-4 text-md font-semibold text-ink/70"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
