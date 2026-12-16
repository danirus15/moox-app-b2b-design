"use client";

import { useKlienRouter } from "@/lib/client";
import { ChevronLeftIcon } from "@/components/icons";

/** Round back button: goes back in history, or to `fallback` when there is none. */
export default function BackButton({
  fallback = "/moox/device",
  className = "",
}: {
  fallback?: string;
  className?: string;
}) {
  const router = useKlienRouter();
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10 ${className}`}
    >
      <ChevronLeftIcon className="h-5 w-5" />
    </button>
  );
}
