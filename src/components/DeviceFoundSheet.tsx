import { GlassesIcon, XIcon } from "./icons";

const DEVICES = ["Moo Asaka", "Moo Axela"];

/**
 * "Device Found" bottom sheet.
 * - With `onClose`: shown as a dimmed modal with a close button (reconnect flow).
 * - Without: pinned to the bottom with no backdrop (searching flow).
 */
export default function DeviceFoundSheet({
  onConnect,
  onClose,
  devices = DEVICES,
}: {
  onConnect: (name: string) => void;
  onClose?: () => void;
  devices?: string[];
}) {
  const sheet = (
    <div className="animate-sheet-up relative w-full rounded-4xl bg-card px-4 pb-10 pt-6 shadow-[0_-10px_40px_rgba(0,0,0,0.18)]">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-ink pl-2">Device Found</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
          >
            <XIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mt-4 space-y-4">
        {devices.map((name) => (
          <div
            key={name}
            className="flex items-center justify-between gap-3 rounded-xl bg-black/5 py-3 pl-4 pr-3 dark:bg-white/5"
          >
            <div className="flex items-center gap-3">
              <img src="/img/kacamata-axela.png" alt="Moox logo" width={40} height={40} className="h-8 w-auto bg-white rounded-lg" />
              <span className="text-md font-semibold text-ink">{name}</span>
            </div>
            <button
              type="button"
              onClick={() => onConnect(name)}
              className="rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-2 py-2 text-xs text-white font-medium shadow"
            >
              Connect Device
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  if (!onClose) {
    return <div className="absolute inset-x-0 bottom-0 z-50 p-2">{sheet}</div>;
  }

  return (
    <div className="absolute inset-0 z-50 flex items-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      {sheet}
    </div>
  );
}
