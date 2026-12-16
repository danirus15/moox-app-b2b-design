"use client";

import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import MooxBackground from "@/components/MooxBackground";
import PageHeader from "@/components/PageHeader";

type Slide = { img: string; title: string; action: string; desc: string };

const axelaSlides: Slide[] = [
  {
    img: "/img/howto/axela/01.png",
    title: "Take Photo",
    action: "Press Button Once",
    desc: "When taking photos, the indicator light on the outside of the glasses will flash.",
  },
  {
    img: "/img/howto/axela/01.png",
    title: "Record Video",
    action: "Press Button Twice",
    desc: "When taking photos, the indicator light on the outside of the glasses will flash.",
  },
  {
    img: "/img/howto/axela/01.png",
    title: "Ask Moo",
    action: "Hold button for 2 seconds",
    desc: "Ask Moo, the artificial intelligence from Moox. ",
  },
  {
    img: "/img/howto/axela/02.png",
    title: "Audio Preferences",
    action: "Touchpad control",
    desc: "Ask Moo, the artificial intelligence from Moox. ",
  },
];

const axakaSlides: Slide[] = [
  {
    img: "/img/howto/axaka/01.png",
    title: "Play / Pause",
    action: "Press Button Once",
    desc: "Press the button on the temple to play or pause your audio.",
  },
  {
    img: "/img/howto/axaka/01.png",
    title: "Record Audio",
    action: "Hold button for 2 seconds",
    desc: "Hold the button to start or stop recording audio.",
  },
  {
    img: "/img/howto/axaka/02.png",
    title: "Volume & Tracks",
    action: "Swipe the Touchpad",
    desc: "Swipe the touchpad to adjust the volume or skip tracks.",
  },
];

function DeviceGuideInner() {
  const searchParams = useSearchParams();
  const isAxaka = searchParams.get("device") === "axaka";
  const slides = isAxaka ? axakaSlides : axelaSlides;
  const manual = isAxaka ? "/manual/manual-axaka.pdf" : "/manual/manual-axela.pdf";

  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);

  const go = (dir: number) =>
    setIdx((i) => Math.min(slides.length - 1, Math.max(0, i + dir)));

  return (
    <main className="flex h-full flex-col relative isolate bg-[var(--pg)] dark:bg-[#050d26]">
      <MooxBackground />
      <div className="flex-1 overflow-y-auto pt-12">
        <div className="px-5"><PageHeader title="Device Guide" /></div>

        {/* carousel */}
        <div
          className="relative mt-6 overflow-hidden "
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
          <div
            className="flex transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${idx * 100}%)` }}
          >
            {slides.map((s, i) => (
              <div key={i} className="relative w-full shrink-0 text-center">
                <div className="flex w-full items-center justify-center">
                  <img src={s.img} alt="" className="w-full object-contain" />
                </div>
                <div className="mt-4 px-5 text-center left-0 bottom-0">
                  <h2 className="mt-4 text-md font-semibold uppercase text-ink">{s.title}</h2>
                  <h2 className="mt-1 text-xl font-bold text-ink">{s.action}</h2>
                  <p className="mt-2 px-16 text-base font-medium text-ink/65">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {idx > 0 && (
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Sebelumnya"
              className="absolute left-3 top-[85%] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/5 text-ink dark:bg-white/10"
            >
              <ChevronLeftIcon className="h-6 w-6" />
            </button>
          )}
          {idx < slides.length - 1 && (
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Berikutnya"
              className="absolute right-3 top-[85%] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/5 text-ink dark:bg-white/10"
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          )}
        </div>

        {/* dots */}
        <div className="mt-4 flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIdx(i)}
              className={`h-2 rounded-full transition-all ${
                i === idx ? "w-5 bg-[var(--acc)]" : "w-2 bg-ink/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* download */}
      <div className="px-5 pb-8">
        <a
          href={manual}
          download
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          Download Manual Book
        </a>
      </div>
    </main>
  );
}

export default function DeviceGuidePage() {
  return (
    <Suspense fallback={<main className="h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26]" />}>
      <DeviceGuideInner />
    </Suspense>
  );
}
