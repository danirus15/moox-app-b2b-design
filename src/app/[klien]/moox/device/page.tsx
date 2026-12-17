"use client";

import Link from "@/components/KlienLink";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import Battery from "@/components/Battery";
import MooxBackground from "@/components/MooxBackground";
import WarehouseStock from "@/components/WarehouseStock";
import MachineList from "@/components/MachineList";
import { RoleCard, RoleTasks } from "@/components/RoleDashboard";
import ParcelList from "@/components/ParcelList";
import TowerList from "@/components/TowerList";
import StoreShelves from "@/components/StoreShelves";
import { CLIENT_LOGO, isIndustrial, useClient, useKlienRouter, useRole } from "@/lib/client";
import {
  AlbumEmpty,
  AlbumFilters,
  AlbumGrid,
  MediaViewer,
  filterGroups,
  flatten,
  groups,
  pillShadow,
  type Filter,
} from "@/components/MooxAlbum";
import { articles } from "@/data/articles";
import DeviceNotifications, { type NotifState } from "@/components/DeviceNotifications";
import { useDevice } from "@/components/DeviceProvider";
import {
  PlusIcon,
  CameraIcon,
  MicIcon,
  GearIcon,
  LinkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/icons";

type DeviceOpt = { id: string; name: string; image: string; settingsHref: string };

// The paired glasses you can swipe between on the dashboard.
const devices: DeviceOpt[] = [
  { id: "axela", name: "MOO Axela", image: "/img/kacamata-axela.png", settingsHref: "/moox/device/settings" },
  { id: "axaka", name: "MOO Axaka", image: "/img/kacamata-axaka.png", settingsHref: "/moox/device/settings?device=axaka" },
];

function MooxDevicePage() {
  const { connected, battery, connect } = useDevice();
  const client = useClient();
  const logo = CLIENT_LOGO[client];
  const role = useRole();
  const home = role ? `/role/${role.slug}` : "/moox/device";
  const router = useKlienRouter();
  const [active, setActive] = useState<Filter>("all");
  const [deviceIndex, setDeviceIndex] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const device = devices[deviceIndex];
  const heroTouchX = useRef<number | null>(null);
  const switchDevice = (dir: number) =>
    setDeviceIndex((i) => Math.min(devices.length - 1, Math.max(0, i + dir)));
  const onHeroTouchStart = (e: React.TouchEvent) => {
    heroTouchX.current = e.touches[0].clientX;
  };
  const onHeroTouchEnd = (e: React.TouchEvent) => {
    if (heroTouchX.current === null) return;
    const dx = e.changedTouches[0].clientX - heroTouchX.current;
    if (Math.abs(dx) > 40) switchDevice(dx < 0 ? 1 : -1);
    heroTouchX.current = null;
  };
  const searchParams = useSearchParams();
  const preview = searchParams.get("state") === "disconnected";
  const emptyAlbum = searchParams.get("album") === "empty";
  const notifParam = searchParams.get("notif") ?? "";
  const notif = (
    ["storage", "lowbat", "tready", "timporting", "tdone", "tfailed"].includes(
      notifParam,
    )
      ? notifParam
      : "none"
  ) as NotifState;

  // Battery state preview via ?battery=low|charging|empty (default: full)
  const batteryParam = searchParams.get("battery");
  const charging = batteryParam === "charging";
  const batteryLevel =
    batteryParam === "empty" ? 0 : batteryParam === "low" ? 18 : battery;
  const [headerH, setHeaderH] = useState(0);
  const [compactH, setCompactH] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const [showTip, setShowTip] = useState(true);
  const [albumStuck, setAlbumStuck] = useState(false);
  const [albumTab, setAlbumTab] = useState<"album" | "explore">("album");
  const headerRef = useRef<HTMLDivElement>(null);
  const compactRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const albumRef = useRef<HTMLElement>(null);
  const threshold = useRef(260);
  const ticking = useRef(false);

  const showConnected = connected && !preview;

  // Show the AI tooltip on load, then fade it out.
  useEffect(() => {
    const t = setTimeout(() => setShowTip(false), 2000);
    return () => clearTimeout(t);
  }, []);

  // Measure the sticky header + compact card so the album header can pin below them.
  useLayoutEffect(() => {
    if (headerRef.current) setHeaderH(headerRef.current.offsetHeight);
    setCompactH(showConnected && compactRef.current ? compactRef.current.offsetHeight : 0);
  }, [showConnected]);

  // Collapse once the device info has nearly scrolled out of view.
  useLayoutEffect(() => {
    if (heroRef.current) {
      threshold.current = Math.max(100, heroRef.current.offsetHeight - 110);
    }
  }, [showConnected]);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      const t = threshold.current;
      setCollapsed((prev) => (prev ? top > t - 60 : top > t));
      if (albumRef.current) {
        setAlbumStuck(top >= albumRef.current.offsetTop - (headerH + compactH));
      }
      ticking.current = false;
    });
  };

  const sourceGroups = emptyAlbum ? [] : groups;
  const albumEmpty = sourceGroups.length === 0;
  const visible = filterGroups(sourceGroups, active);

  const compact = showConnected && collapsed;

  // Flat list of the currently-visible media for the swipeable viewer.
  const flat = flatten(visible);

  return (
    <main className="relative isolate flex h-full flex-col overflow-clip bg-[var(--pg)] dark:bg-[#050d26]">
      <MooxBackground />
      <div
        onScroll={onScroll}
        className="no-scrollbar relative flex-1 overflow-y-auto overflow-x-hidden pb-28"
      >
        {/* sticky header — always visible */}
        <div ref={headerRef} className={`sticky top-0 z-40 px-5 pt-12 py-2 transition-colors duration-200 ${
            collapsed ? "bg-[var(--pg)]/60 backdrop-blur-xl dark:bg-[#050d26]/60" : "bg-transparent"
          }`}>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={logo.src} alt={logo.alt} className={`${logo.heightClass} w-auto ${logo.darkClass ?? ""}`} />
              <span className="h-7 w-px bg-ink/15 dark:bg-white/20" aria-hidden="true" />
              <img src="/img/logo-moox-color.svg" alt="Moox logo" className="h-5 w-auto dark:brightness-0 dark:invert" />
            </div>
            {/* Action pill: settings + add device */}
            <div className="relative flex h-12 items-center gap-1 rounded-full bg-white px-1.5 shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10">
              <Link
                href="/profile"
                aria-label="Settings"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-black/5 dark:hover:bg-white/10"
              >
                <GearIcon className="h-6 w-6" />
              </Link>
              <Link
                href="/moox/searching"
                aria-label="Add device"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-black/5 dark:hover:bg-white/10"
              >
                <PlusIcon className="h-6 w-6" />
              </Link>
            </div>
          </div>
        </div>

        {/* notifications */}
        <DeviceNotifications
          initial={notif}
          wifiConnected={searchParams.get("wifi") === "connected"}
        />

        {/* compact device card — pinned under the header, fades in when collapsed */}
        {showConnected && (
          <div
            className="sticky z-30"
            style={{ top: headerH }}
          >
            <div
              ref={compactRef}
              className="bg-[var(--pg)]/60 backdrop-blur-xl dark:bg-[#050d26]/60 px-5 pb-4 pt-2"
            >
              <div className="flex items-center justify-between gap-3 rounded-full bg-white py-1.5 pl-5 pr-1.5 shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10">
                <div className="flex flex-row items-center gap-1">
                  <div className="flex h-12 w-24 items-center justify-center">
                    <img
                      src={device.image}
                      alt={`${device.name} glasses`}
                      className="max-h-full w-auto object-contain"
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-1 pl-1">
                    <Battery level={batteryLevel} charging={charging} className="h-4 w-auto" />
                    <span className="text-[12px] font-semibold text-ink/70">{batteryLevel}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <QuickActions deviceId={device.id} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* device info: hanya saat kacamata belum terhubung */}
        {!showConnected && (
        <div
          ref={heroRef}
          className={`px-5 transition-opacity duration-150 ${
            compact ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* device name + battery (glasses & case), centered above the hero */}
          <div className="mt-4 flex flex-col items-center text-center">
            <div className="flex items-center gap-2">
              <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-ink">{device.name}</h1>
              {showConnected && (
                <Link
                  href={device.settingsHref}
                  aria-label="Device settings"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] transition active:scale-95 dark:bg-white/10"
                >
                  <GearIcon className="h-5 w-5" />
                </Link>
              )}
            </div>
            {showConnected ? (
              <div className="mt-1.5 flex items-center gap-4 text-[13px] font-medium text-ink/70">
                <span className="flex items-center gap-1.5">
                  Glasses
                  <Battery level={batteryLevel} charging={charging} className="h-4 w-auto" />
                  {batteryLevel}%
                </span>
                <span className="flex items-center gap-1.5 text-[#17a93a]">
                  <span className="h-2 w-2 rounded-full bg-[#17a93a]" />
                  Connected
                </span>
              </div>
            ) : (
              <span className="mt-1.5 inline-flex items-center gap-2 text-[13px] font-medium text-[#e03030]">
                <span className="h-2 w-2 rounded-full bg-[#e03030]" />
                Disconnected
              </span>
            )}
          </div>

          {/* glasses hero — swipe / arrows switch glasses in place (fixed height) */}
          <div
            className="relative mt-2"
            onTouchStart={onHeroTouchStart}
            onTouchEnd={onHeroTouchEnd}
          >
            {/* dark mode glow behind the glasses (outside the clipped track so the blur stays round) */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] opacity-0 blur-3xl dark:opacity-60" />
            {/* sliding track — all glasses side by side */}
            <div className="relative h-48 overflow-hidden">
              <div
                className="flex h-full transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${deviceIndex * 100}%)` }}
              >
                {devices.map((d) => (
                  <div
                    key={d.id}
                    className="relative flex h-full w-full shrink-0 items-center justify-center"
                  >
                    <img
                      src={d.image}
                      alt={`${d.name} glasses`}
                      className={`relative z-2 max-h-full w-auto object-contain drop-shadow-[0_18px_26px_rgba(0,0,0,0.2)] ${
                        showConnected ? "" : "opacity-40 grayscale"
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute bottom-4 h-[5px] w-full rounded-full bg-black/50 blur-md" />
            {/* switch glasses — previous */}
            {showConnected && deviceIndex > 0 && (
              <button
                type="button"
                onClick={() => switchDevice(-1)}
                aria-label="Previous glasses"
                className="absolute left-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-md backdrop-blur dark:bg-white/15"
              >
                <ChevronLeftIcon className="h-6 w-6" />
              </button>
            )}
            {/* switch glasses — next */}
            {showConnected && deviceIndex < devices.length - 1 && (
              <button
                type="button"
                onClick={() => switchDevice(1)}
                aria-label="Next glasses"
                className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-md backdrop-blur dark:bg-white/15"
              >
                <ChevronRightIcon className="h-6 w-6" />
              </button>
            )}
          </div>

          {/* pager dots — which glasses is active */}
          {showConnected && (
            <div className="mt-4 flex justify-center gap-2">
              {devices.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  aria-label={`Select ${d.name}`}
                  onClick={() => setDeviceIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === deviceIndex ? "w-5 bg-[var(--acc)]" : "w-2 bg-ink/20"
                  }`}
                />
              ))}
            </div>
          )}

          {/* actions / connect */}
          {showConnected ? (
            device.id === "axaka" ? (
              <div className="mt-6 flex items-stretch gap-1 rounded-[32px] bg-white p-1.5 shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10">
                <button
                  type="button"
                  className="flex w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-[26px] py-3 transition hover:bg-black/5 active:scale-[0.97] dark:hover:bg-white/10"
                >
                  <MicIcon className="h-7 w-7 text-ink" />
                  <span className="text-[12px] font-semibold text-ink">Record Audio</span>
                </button>
                <span className="my-3 w-px bg-ink/10" />
                <MusicPlayer />
              </div>
            ) : (
              <div className="mt-6">
                <BigActions />
              </div>
            )
          ) : (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                disabled={connecting}
                onClick={() => {
                  setConnecting(true);
                  setTimeout(() => {
                    connect();
                    router.replace(home);
                  }, 1600);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-6 py-3 text-md font-semibold text-white shadow-lg disabled:opacity-90"
              >
                {connecting ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <LinkIcon className="h-5 w-5" />
                    Reconnect
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        )}

        {/* daftar utama sesuai jenis klien */}
        {role && <RoleCard role={role} />}
        {role?.board ? (
          <RoleTasks board={role.board} slug={role.slug} stickyTop={headerH + compactH} />
        ) : client === "ekspedisi" ? (
          <ParcelList stickyTop={headerH + compactH} />
        ) : client === "indomaret" ? (
          <StoreShelves stickyTop={headerH + compactH} />
        ) : client === "protelindo" ? (
          <TowerList stickyTop={headerH + compactH} />
        ) : isIndustrial(client) ? (
          <MachineList stickyTop={headerH + compactH} />
        ) : (
          <WarehouseStock stickyTop={headerH + compactH} />
        )}
      </div>

      {/* floating AI assistant */}
      <div className="absolute bottom-8 right-4 z-30 flex flex-col items-end">
        <span
          className={`mb-1 rounded-lg bg-black/80 px-2 py-1.5 text-[10px] font-medium text-white shadow-md backdrop-blur-sm transition-opacity duration-500 ${
            showTip ? "opacity-100" : "opacity-0"
          }`}
        >
          Ask me anything
        </span>
        <Link
          href={role ? `${home}/ai` : "/moox/ai"}
          aria-label="Ask MOOX AI"
          className="transition active:scale-95"
        >
          <img src="/img/icon-ai.webp" alt="MOOX AI" className="w-20 drop-shadow-[0_8px_20px_rgb(var(--acc-rgb)_/_0.45)]" />
        </Link>
      </div>

      {/* media viewer — tap a tile, swipe / arrows to move */}
      {viewer !== null && (
        <MediaViewer flat={flat} viewer={viewer} onChange={setViewer} onClose={() => setViewer(null)} />
      )}
    </main>
  );
}

/** Now-playing music card shown beside "Record Audio" on the Axaka dashboard. */
function MusicPlayer() {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2 text-ink">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">Closer To The Edge</p>
          <p className="truncate text-[11px] text-ink/50">Thirty Seconds to Mars</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" aria-label="Previous" className="text-ink/60 transition hover:text-ink">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M6 6h2v12H6zM20 6v12l-9-6z" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying((p) => !p)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[var(--acc)] to-[var(--acc2)] text-white shadow-[0_6px_14px_-8px_rgb(var(--acc-rgb)_/_0.8)] transition active:scale-95"
          >
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <button type="button" aria-label="Next" className="text-ink/60 transition hover:text-ink">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M16 6h2v12h-2zM4 6v12l9-6z" />
            </svg>
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-[10px] text-ink/50">0:33</span>
        <div className="relative h-1 flex-1 rounded-full bg-ink/10">
          <div className="absolute inset-y-0 left-0 w-1/5 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)]" />
        </div>
        <span className="text-[10px] text-ink/50">-4:00</span>
      </div>
    </div>
  );
}

/** Big action cards in the hero (Axela capture controls). */
/** Take Photo / Record Video / Record Audio in one white capsule (matches the header pill). */
function BigActions() {
  const item =
    "flex flex-1 flex-col items-center justify-center gap-1.5 rounded-full py-3 transition hover:bg-black/5 active:scale-[0.97] dark:hover:bg-white/10";
  return (
    <div className="flex items-stretch rounded-full bg-white p-1.5 shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10">
      <button type="button" className={item}>
        <CameraIcon className="h-7 w-7 text-ink" />
        <span className="text-[12px] font-semibold text-ink">Take Photo</span>
      </button>
      <button type="button" className={item}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-red-300">
          <span className="h-3.5 w-3.5 rounded-full bg-red-500" />
        </span>
        <span className="text-[12px] font-semibold text-ink">Record Video</span>
      </button>
      <button type="button" className={item}>
        <MicIcon className="h-7 w-7 text-ink" />
        <span className="text-[12px] font-semibold text-ink">Record Audio</span>
      </button>
    </div>
  );
}

function QuickBtn({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-12 w-12 items-center justify-center rounded-full text-ink transition hover:bg-black/5 active:scale-95 dark:hover:bg-white/10"
    >
      {children}
    </button>
  );
}

/** Compact quick-action buttons shown in the collapsed header card. */
function QuickActions({ deviceId }: { deviceId: string }) {
  if (deviceId === "axaka") {
    return (
      <QuickBtn label="Record audio">
        <MicIcon className="h-6 w-6" />
      </QuickBtn>
    );
  }
  return (
    <>
      <QuickBtn label="Take photo">
        <CameraIcon className="h-6 w-6" />
      </QuickBtn>
      <QuickBtn label="Record video">
        <span className="h-5 w-5 rounded-full bg-red-500" />
      </QuickBtn>
      <QuickBtn label="Record audio">
        <MicIcon className="h-6 w-6" />
      </QuickBtn>
    </>
  );
}

export default function MooxDevicePageWrapper() {
  return (
    <Suspense fallback={<main className="h-full bg-[var(--pg)] dark:bg-[#050d26]" />}>
      <MooxDevicePage />
    </Suspense>
  );
}
