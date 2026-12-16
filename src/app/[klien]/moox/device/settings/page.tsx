"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import Battery from "@/components/Battery";
import { useDevice } from "@/components/DeviceProvider";
import { BookOpen, Cpu, Glasses, PenLine, RefreshCcw, RotateCw, ShieldCheck, Unlink, Video } from "lucide-react";
import BackButton from "@/components/BackButton";
import { SettingsGroup, SettingsRow } from "@/components/SettingsList";
import { getSettingsDevice, deviceQuery } from "./devices";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";

type ConfirmKind = "restart" | "reset" | "delete";

const confirmConfig: Record<
  ConfirmKind,
  { title: string; message: string; label: string; destructive: boolean }
> = {
  restart: {
    title: "Restart Device?",
    message:
      "Your MOO device will restart. This takes a few seconds.",
    label: "Restart",
    destructive: false,
  },
  reset: {
    title: "Reset to Factory Settings?",
    message:
      "All settings and data on the device will be erased and restored to defaults. This action cannot be undone.",
    label: "Reset",
    destructive: true,
  },
  delete: {
    title: "Remove Device Connection?",
    message:
      "The device will be disconnected from your account. You'll need to pair it again to use it.",
    label: "Remove",
    destructive: true,
  },
};

function ConfirmSheet({
  image,
  title,
  message,
  confirmLabel,
  destructive,
  onClose,
  onConfirm,
}: {
  image: string;
  title: string;
  message: string;
  confirmLabel: string;
  destructive: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[402px] items-end p-2">
      {/* backdrop */}
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />

      {/* sheet */}
      <div className="animate-sheet-up relative w-full overflow-hidden rounded-[2.5rem] bg-card px-6 pb-8 pt-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="mt-4 flex h-28 items-center justify-center">
          <img src={image} alt="" className="max-h-full w-auto object-contain" />
        </div>

        <h2 className="mt-6 text-center text-xl font-semibold text-ink">{title}</h2>
        <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
          {message}
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full rounded-full py-4 text-lg font-semibold text-white shadow-lg ${
              destructive
                ? "bg-[#e03030]"
                : "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)]"
            }`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full py-4 text-md font-semibold text-ink/70"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function MooxDeviceSettingsInner() {
  const router = useKlienRouter();
  const searchParams = useSearchParams();
  const { deviceName, battery, disconnect } = useDevice();
  const device = getSettingsDevice(searchParams.get("device"));
  const q = deviceQuery(device.id);
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);

  function handleConfirm() {
    if (confirm === "delete") {
      disconnect();
      router.push("/moox/device");
    }
    // restart & reset: perangkat memproses sendiri — cukup tutup sheet
    setConfirm(null);
  }

  return (
    <main className={`${mooxPageBg} min-h-full pb-16`}>
      <MooxBackground />

      {/* Header: back · title */}
      <header className="relative flex items-center justify-center px-5 pt-12">
        <span className="absolute left-5">
          <BackButton />
        </span>
        <h1 className="text-[17px] font-semibold text-ink">Device Settings</h1>
      </header>

      {/* Device hero: glasses, name, status */}
      <section className="flex flex-col items-center px-5 pt-4 text-center">
        <div className="relative flex h-36 w-full items-center justify-center">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-28 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] opacity-0 blur-3xl dark:opacity-60" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={device.image} alt={`${device.name} glasses`} className="relative max-h-full w-auto object-contain" />
        </div>
        <h2 className="mt-3 text-[24px] font-semibold tracking-tight text-ink">{deviceName}</h2>
        <div className="mt-1.5 flex items-center gap-4 text-[13px] font-medium text-ink/70">
          <span className="flex items-center gap-1.5 text-[#17a93a]">
            <span className="h-2 w-2 rounded-full bg-[#17a93a]" />
            Connected
          </span>
          <span className="flex items-center gap-1.5">
            <Battery level={battery} className="h-4 w-auto" />
            {battery}%
          </span>
        </div>
      </section>

      <div className="px-5">
        <SettingsGroup title="Device">
          <SettingsRow icon={PenLine} label="Device Name" value={deviceName} href={`/moox/device/settings/name${q}`} />
          <SettingsRow icon={Cpu} label="Firmware" value="1.00.05" href={`/moox/device/settings/firmware${q}`} />
          <SettingsRow icon={Glasses} label="Model" value={device.model} />
          <SettingsRow icon={ShieldCheck} label="Warranty Period" value="7 July 2027" href={`/moox/device/settings/warranty${q}`} />
        </SettingsGroup>

        <SettingsGroup title="General">
          <SettingsRow icon={Video} label="Recording Settings" href={`/moox/device/settings/recording${q}`} />
          <SettingsRow icon={BookOpen} label="Device Guide" href={`/moox/device/settings/guide${q}`} />
        </SettingsGroup>

        <SettingsGroup title="Maintenance">
          <SettingsRow icon={RotateCw} label="Restart Device" onClick={() => setConfirm("restart")} />
          <SettingsRow icon={RefreshCcw} label="Reset to Factory Settings" onClick={() => setConfirm("reset")} />
          <SettingsRow icon={Unlink} label="Remove Device Connection" danger onClick={() => setConfirm("delete")} />
        </SettingsGroup>
      </div>

      {confirm && (
        <ConfirmSheet
          image={device.image}
          title={confirmConfig[confirm].title}
          message={confirmConfig[confirm].message}
          confirmLabel={confirmConfig[confirm].label}
          destructive={confirmConfig[confirm].destructive}
          onClose={() => setConfirm(null)}
          onConfirm={handleConfirm}
        />
      )}
    </main>
  );
}

export default function MooxDeviceSettingsPage() {
  return (
    <Suspense fallback={<main className="min-h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26]" />}>
      <MooxDeviceSettingsInner />
    </Suspense>
  );
}
