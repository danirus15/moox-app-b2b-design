"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRightIcon } from "@/components/icons";
import { getSettingsDevice } from "../devices";
import MooxBackground from "@/components/MooxBackground";
import PageHeader from "@/components/PageHeader";

const videoFormats = ["Landscape", "Portrait"];
const videoDurations = ["1 minute", "3 minutes", "5 minutes"];
const audioDurations = ["30 minutes", "1 hour", "2 hours"];
const audioModes = ["Stereo", "Mono"];
const audioQualities = ["Standard", "High", "Lossless"];

function SelectRow({
  label,
  value,
  options,
  onChange,
  last,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between px-5 py-4 ${
        last ? "" : "border-b border-line"
      }`}
    >
      <span className="text-md font-semibold text-ink">{label}</span>
      <div className="relative flex items-center">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="cursor-pointer appearance-none bg-transparent pr-6 text-right text-md font-medium text-ink/45 outline-none"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronRightIcon className="pointer-events-none absolute right-0 h-5 w-5 text-ink/40" />
      </div>
    </div>
  );
}

function Toggle({
  label,
  on,
  onToggle,
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <section className="mt-6 flex items-center justify-between rounded-[28px] bg-white/50 px-5 py-4 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
      <span className="text-md font-semibold text-ink">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          on ? "bg-[var(--acc)]" : "bg-neutral-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
            on ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </section>
  );
}

function RecordingSettingsInner() {
  const searchParams = useSearchParams();
  const device = getSettingsDevice(searchParams.get("device"));

  // Shared
  const [audioDur, setAudioDur] = useState(audioDurations[0]);
  // Axela (video + audio)
  const [watermark, setWatermark] = useState(true);
  const [format, setFormat] = useState(videoFormats[0]);
  const [videoDur, setVideoDur] = useState(videoDurations[1]);
  // Axaka (audio only)
  const [noiseReduction, setNoiseReduction] = useState(true);
  const [audioMode, setAudioMode] = useState(audioModes[0]);
  const [audioQuality, setAudioQuality] = useState(audioQualities[1]);

  return (
    <main className="min-h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26] pb-16">
      <MooxBackground />
      <div className="px-5 pt-12">
        <PageHeader title="Recording Settings" />

        {device.audioOnly ? (
          <>
            {/* Axaka — audio only */}
            <Toggle
              label="Noise Reduction"
              on={noiseReduction}
              onToggle={() => setNoiseReduction((v) => !v)}
            />

            <section className="mt-5 overflow-hidden rounded-[28px] bg-white/50 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
              <SelectRow
                label="Audio Mode"
                value={audioMode}
                options={audioModes}
                onChange={setAudioMode}
              />
              <SelectRow
                label="Audio Quality"
                value={audioQuality}
                options={audioQualities}
                onChange={setAudioQuality}
              />
              <SelectRow
                label="Max. Audio Duration"
                value={audioDur}
                options={audioDurations}
                onChange={setAudioDur}
                last
              />
            </section>
          </>
        ) : (
          <>
            {/* Axela — video + audio */}
            <Toggle
              label="Watermark"
              on={watermark}
              onToggle={() => setWatermark((v) => !v)}
            />

            <section className="mt-5 overflow-hidden rounded-[28px] bg-white/50 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
              <SelectRow
                label="Video Format"
                value={format}
                options={videoFormats}
                onChange={setFormat}
              />
              <SelectRow
                label="Max. Video Duration"
                value={videoDur}
                options={videoDurations}
                onChange={setVideoDur}
              />
              <SelectRow
                label="Max. Audio Duration"
                value={audioDur}
                options={audioDurations}
                onChange={setAudioDur}
                last
              />
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default function RecordingSettingsPage() {
  return (
    <Suspense fallback={<main className="min-h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26]" />}>
      <RecordingSettingsInner />
    </Suspense>
  );
}
