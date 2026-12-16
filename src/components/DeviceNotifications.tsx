"use client";

import { useEffect, useRef, useState } from "react";

export type NotifState =
  | "none"
  | "storage"
  | "lowbat"
  | "tready"
  | "timporting"
  | "tdone"
  | "tfailed";

export default function DeviceNotifications({
  initial = "none",
  wifiConnected = false,
}: {
  initial?: NotifState;
  /** When true the device WiFi is already connected — skip the allow sheet and
   * show the "don't close the app" warning before importing. */
  wifiConnected?: boolean;
}) {
  const [state, setState] = useState<NotifState>(initial);
  const [askWifi, setAskWifi] = useState(false);
  const [warn, setWarn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setState(initial), [initial]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // WiFi connected → import warning; otherwise ask to connect WiFi first.
  const requestImport = () => (wifiConnected ? setWarn(true) : setAskWifi(true));
  const startImport = () => {
    setAskWifi(false);
    setWarn(false);
    setState("timporting");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("tdone"), 3000);
  };

  if (state === "none") return null;

  const warning =
    state === "storage" || state === "lowbat" || state === "tfailed";
  const bg = warning ? "#FF6200" : "var(--acc)";
  const base =
    "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-white shadow-sm";

  return (
    <>
    <div className="px-5 pt-3">
      {state === "storage" && (
        <div className={base} style={{ backgroundColor: bg }}>
          <Badge color={bg}>
            <AlertGlyph />
          </Badge>
          <span>Penyimpanan penuh. Segera impor media.</span>
          <button type="button" onClick={requestImport} className="ml-auto font-extrabold">
            Impor
          </button>
        </div>
      )}

      {state === "lowbat" && (
        <div className={base} style={{ backgroundColor: bg }}>
          <Badge color={bg}>
            <AlertGlyph />
          </Badge>
          <span>Baterai hampir habis. Charge perangkat anda.</span>
          <CloseButton onClick={() => setState("none")} />
        </div>
      )}

      {state === "tready" && (
        <div className={base} style={{ backgroundColor: bg }}>
          <ImageGlyph />
          <span>3 file media terbaru siap diimpor.</span>
          <button type="button" onClick={requestImport} className="ml-auto font-extrabold">
            Impor
          </button>
        </div>
      )}

      {state === "timporting" && (
        <div className={base} style={{ backgroundColor: bg }}>
          <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/35 border-t-white" />
          <span>1/3 file sedang diimpor. 8.46MB/s</span>
        </div>
      )}

      {state === "tdone" && (
        <div className={base} style={{ backgroundColor: bg }}>
          <CheckGlyph />
          <span>3/3 file berhasil diimpor.</span>
          <CloseButton onClick={() => setState("none")} />
        </div>
      )}

      {state === "tfailed" && (
        <div className={base} style={{ backgroundColor: bg }}>
          <ImageGlyph />
          <span>2/3 file gagal diimpor.</span>
          <button type="button" onClick={requestImport} className="ml-auto font-extrabold">
            Impor Ulang
          </button>
        </div>
      )}
    </div>

      {askWifi && (
        <WifiSheet onAllow={startImport} onClose={() => setAskWifi(false)} />
      )}
      {warn && (
        <ImportWarningSheet onContinue={startImport} onClose={() => setWarn(false)} />
      )}
    </>
  );
}

function WifiSheet({
  onAllow,
  onClose,
}: {
  onAllow: () => void;
  onClose: () => void;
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

        <div className="mt-4 flex justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--acc)]/10 text-[var(--acc)]">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.55a11 11 0 0 1 14 0" />
              <path d="M8.5 16.1a6 6 0 0 1 7 0" />
              <path d="M12 19.5h.01" />
            </svg>
          </span>
        </div>

        <h2 className="mt-5 text-center text-xl font-semibold text-ink">
          Sambungkan ke WiFi MOOX?
        </h2>
        <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
          Aplikasi perlu terhubung ke WiFi perangkat MOOX untuk mengimpor media
          kamu.
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={onAllow}
            className="w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
          >
            Izinkan
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full py-4 text-md font-semibold text-ink/70"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}

function ImportWarningSheet({
  onContinue,
  onClose,
}: {
  onContinue: () => void;
  onClose: () => void;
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

        <div className="mt-4 flex justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF6200]/10 text-[#FF6200]">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
          </span>
        </div>

        <h2 className="mt-5 text-center text-xl font-semibold text-ink">
          Jangan tutup aplikasi
        </h2>
        <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
          Penyimpanan pada perangkat akan otomatis dibersihkan setelah impor
          selesai. Jangan tutup aplikasi selama proses berlangsung.
        </p>

        <label className="mt-5 flex items-center justify-center gap-2.5 text-sm font-medium text-ink/70">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-ink/30 text-[var(--acc)] focus:ring-[var(--acc)]/30"
          />
          Jangan ingatkan lagi
        </label>

        <button
          type="button"
          onClick={onContinue}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
        >
          Lanjut Import
        </button>
      </div>
    </div>
  );
}

function Badge({
  children,
  color,
}: {
  children: React.ReactNode;
  color: string;
}) {
  return (
    <span
      className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-white"
      style={{ color }}
    >
      {children}
    </span>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Tutup" className="ml-auto">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </button>
  );
}

function AlertGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function ImageGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m4 18 5-5 3.5 3.5L16 13l4 4" />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5 10 17l9-10" />
    </svg>
  );
}

