"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import MooxBackground from "@/components/MooxBackground";

type NotifId = "birthday" | "lowbat" | "storage" | "importDone" | "importFail";

const items: { id: NotifId; label: string; desc: string }[] = [
  {
    id: "birthday",
    label: "Birthday Voucher",
    desc: "Get notified when your birthday voucher arrives.",
  },
  {
    id: "lowbat",
    label: "Low Battery",
    desc: "Alert when the battery reaches a low level.",
  },
  {
    id: "storage",
    label: "Storage Almost Full",
    desc: "Free up space before capturing new media.",
  },
  {
    id: "importDone",
    label: "Import Complete",
    desc: "Number of files successfully imported.",
  },
  {
    id: "importFail",
    label: "Import Failed",
    desc: "Files that need to be retried.",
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

export default function NotificationsPage() {
  const [on, setOn] = useState<Record<NotifId, boolean>>({
    birthday: true,
    lowbat: true,
    storage: true,
    importDone: true,
    importFail: false,
  });

  const toggle = (id: NotifId) => setOn((p) => ({ ...p, [id]: !p[id] }));

  return (
    <main className="min-h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26] pb-16">
      <MooxBackground />
      <div className="px-5 pt-12">
        <PageHeader title="Notifications" />

        <p className="mt-4 text-sm text-ink/55">
          Choose which notifications you want to receive.
        </p>

        <section className="mt-5 overflow-hidden rounded-[28px] bg-white/50 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]">
          {items.map((it, i) => (
            <div
              key={it.id}
              className={`flex items-center gap-3 px-5 py-4 ${
                i === items.length - 1 ? "" : "border-b border-line"
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold text-[#1A1D50] dark:text-ink">{it.label}</p>
                <p className="text-xs text-ink/50">{it.desc}</p>
              </div>
              <Switch on={on[it.id]} onToggle={() => toggle(it.id)} label={it.label} />
            </div>
          ))}
        </section>

        <p className="mt-6 rounded-2xl bg-white/60 px-4 py-3 text-xs leading-relaxed text-ink/55 dark:bg-chip">
          System notification permission can still control whether notifications
          actually appear.
        </p>
      </div>
    </main>
  );
}
