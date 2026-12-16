"use client";

import { useSearchParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { Suspense, useState } from "react";
import { useDevice } from "@/components/DeviceProvider";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";
import PageHeader from "@/components/PageHeader";
import { getSettingsDevice } from "../devices";

// Same field style as Edit Profile: big text, transparent, teal underline.
const FIELD =
  "w-full border-b-2 border-[var(--acc)] bg-transparent pb-3 pt-1 pr-10 text-[22px] font-medium tracking-tight text-ink caret-[var(--acc)] outline-none transition placeholder:text-ink/25 focus:border-[var(--acc)]";

function EditDeviceName() {
  const router = useKlienRouter();
  const device = getSettingsDevice(useSearchParams().get("device"));
  const { deviceName, setDeviceName } = useDevice();
  const [value, setValue] = useState(deviceName);
  const [saved, setSaved] = useState(false);

  const save = (e?: React.FormEvent) => {
    e?.preventDefault();
    const next = value.trim();
    if (!next) return;
    setDeviceName(next);
    setSaved(true);
    setTimeout(() => router.back(), 900);
  };

  return (
    <main className={`${mooxPageBg} min-h-full pb-16`}>
      <MooxBackground />
      <div className="px-5 pt-12">
        <PageHeader title="Device Name" fallback="/moox/device/settings" />

        {/* device photo */}
        <div className="mt-6 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={device.image} alt="" className="h-36 w-auto object-contain drop-shadow-[0_18px_26px_rgba(0,0,0,0.18)]" />
        </div>

        <form onSubmit={save} noValidate className="mt-8 space-y-6">
          <div>
            <label htmlFor="device-name" className="mb-1 block text-sm font-semibold text-ink/70">
              Device Name
            </label>
            <div className="relative">
              <input
                id="device-name"
                autoFocus
                className={FIELD}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Device name"
                maxLength={30}
              />
              {value && (
                <button
                  type="button"
                  onClick={() => setValue("")}
                  aria-label="Clear"
                  className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/10 text-xs text-ink dark:bg-white/15"
                >
                  ✕
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink/45">{value.length}/30 characters</p>
          </div>

          <button
            type="submit"
            disabled={!value.trim() || saved}
            className="mt-4 w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
          >
            {saved ? "Saved ✓" : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function EditDeviceNamePage() {
  return (
    <Suspense fallback={<main className={`${mooxPageBg} min-h-full`} />}>
      <EditDeviceName />
    </Suspense>
  );
}
