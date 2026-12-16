"use client";

import Link from "@/components/KlienLink";
import { Plus } from "lucide-react";
import BackButton from "@/components/BackButton";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";
import { useDevice } from "@/components/DeviceProvider";
import { settingsDevices } from "@/app/[klien]/moox/device/settings/devices";
import { ChevronRightIcon } from "@/components/icons";

const card = "rounded-[28px] bg-white/50 p-2 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]";

/** Paired glasses: status + shortcut to each device's settings. */
export default function MooxDevicesPage() {
  const { connected, battery } = useDevice();
  const list = Object.values(settingsDevices);

  return (
    <main className={`${mooxPageBg} min-h-full pb-16`}>
      <MooxBackground />

      <header className="relative flex items-center justify-center px-5 pb-6 pt-12">
        <span className="absolute left-5">
          <BackButton fallback="/profile" />
        </span>
        <h1 className="text-[17px] font-semibold text-ink">My Devices</h1>
      </header>

      <div className="px-5">
        <h2 className="px-2 pb-2.5 text-[17px] font-semibold text-ink">Paired glasses</h2>
        <div className={card}>
          {list.map((d, i) => {
            // Demo: the first glasses is the one currently connected.
            const isOn = connected && i === 0;
            return (
              <Link
                key={d.id}
                href={`/moox/device/settings?device=${d.id}`}
                className="flex items-center gap-3.5 rounded-2xl px-2 py-2 transition hover:bg-black/[0.03] dark:hover:bg-white/5"
              >
                <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#f2f4f6] dark:bg-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.image} alt="" className="max-h-10 w-auto object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-ink">MOO {d.model}</span>
                  <span className={`mt-0.5 flex items-center gap-1.5 text-[12px] font-medium ${isOn ? "text-[#17a93a]" : "text-ink/45"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${isOn ? "bg-[#17a93a]" : "bg-ink/30"}`} />
                    {isOn ? `Connected · ${battery}%` : "Not connected"}
                  </span>
                </span>
                <ChevronRightIcon className="h-5 w-5 text-ink/30" />
              </Link>
            );
          })}
        </div>

        <Link
          href="/moox/searching"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgb(var(--acc-rgb)_/_0.8)] transition active:scale-[0.98]"
        >
          <Plus className="h-5 w-5" />
          Add device
        </Link>
      </div>
    </main>
  );
}
