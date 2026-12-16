"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Glasses = { l: string; r: string };

const glasses: Glasses[] = [
  { l: "−1.25", r: "−1.25" },
  { l: "−2.00", r: "−1.75" },
];

export default function YourGlassesCard() {
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);

  const go = (dir: number) =>
    setIdx((i) => Math.min(glasses.length - 1, Math.max(0, i + dir)));

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white/80 p-0 shadow-sm backdrop-blur-sm dark:bg-white/10 "
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* swipeable track — fills the remaining height */}
      <div className="relative mt-1 flex-1 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
            <div key="1" className="relative overflow-hidden flex flex-col h-full w-full shrink-0 p-2">
              <p className="text-sm text-navy dark:text-ink">Your Glasses</p>
              <img
                src="/img/glasses.svg"
                alt="Your glasses"
                className="pointer-events-none absolute left-[40%] top-[60%] h-16 w-auto -translate-y-1/2 dark:brightness-0 dark:invert"
              />
              <div className="relative z-10 p-1 mt-3">
                <p className="text-xs font-bold text-navy dark:text-ink">Lens</p>
                <p className="text-xs font-medium text-navy/80 dark:text-ink/70">
                  L : -1.25
                </p>
                <p className="text-xs font-medium text-navy/80 dark:text-ink/70">
                  R : -1.25
                </p>
              </div>
            </div>
            <div key="2" className="relative overflow-hidden flex flex-col h-full w-full shrink-0 p-2">
              <p className="text-sm text-navy dark:text-ink">Your Glasses</p>
              <img
                src="/img/glasses.svg"
                alt="Your glasses"
                className="pointer-events-none absolute left-[40%] top-[60%] h-16 w-auto -translate-y-1/2 dark:brightness-0 dark:invert"
              />
              <div className="relative z-10 p-1 mt-3">
                <p className="text-xs font-bold text-navy dark:text-ink">Lens</p>
                <p className="text-xs font-medium text-navy/80 dark:text-ink/70">
                  L : -1.25
                </p>
                <p className="text-xs font-medium text-navy/80 dark:text-ink/70">
                  R : -1.25
                </p>
              </div>
            </div>
        </div>
      </div>

      {/* dots */}
      <div className="mt-0 flex gap-1.5 justify-center px-2 pb-2">
        {glasses.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Glasses ${i + 1}`}
            onClick={() => setIdx(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === idx ? "w-4 bg-navy dark:bg-ink" : "w-1.5 bg-navy/25 dark:bg-ink/25"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
