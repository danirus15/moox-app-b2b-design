"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import MooxBackground from "@/components/MooxBackground";

type PermId = "bluetooth" | "location" | "wifi";

const items: { id: PermId; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    id: "bluetooth",
    label: "Bluetooth",
    desc: "Find and connect to your MOO glasses.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m7 7 10 10-5 5V2l5 5L7 17" />
      </svg>
    ),
  },
  {
    id: "location",
    label: "Location",
    desc: "Discover nearby devices and stores.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21s-7-5.2-7-11a7 7 0 0 1 14 0c0 5.8-7 11-7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    desc: "Import media from your glasses.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.55a11 11 0 0 1 14 0" />
        <path d="M8.5 16.1a6 6 0 0 1 7 0" />
        <path d="M12 19.5h.01" />
      </svg>
    ),
  },
];

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        on ? "bg-[var(--acc)]" : "bg-neutral-300 dark:bg-white/15"
      }`}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export default function PermissionsPage() {
  const [perms, setPerms] = useState<Record<PermId, boolean>>({
    bluetooth: true,
    location: false,
    wifi: true,
  });

  const toggle = (id: PermId) => setPerms((p) => ({ ...p, [id]: !p[id] }));

  return (
    <main className="min-h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26] pb-16">
      <MooxBackground />
      <div className="px-5 pt-12">
        <PageHeader title="Permissions" />

        <p className="mt-4 text-sm text-ink/55">
          Control what MOO can access on your phone.
        </p>

        <section className="mt-5 overflow-hidden rounded-[28px] bg-white/50 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
          {items.map((it, i) => (
            <div
              key={it.id}
              className={`flex items-center gap-3 px-5 py-4 ${
                i === items.length - 1 ? "" : "border-b border-line"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[var(--acc)] dark:bg-white/5 dark:text-teal">
                {it.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold text-[#1A1D50] dark:text-ink">{it.label}</p>
                <p className="text-xs text-ink/50">{it.desc}</p>
              </div>
              <Switch on={perms[it.id]} onToggle={() => toggle(it.id)} label={it.label} />
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
