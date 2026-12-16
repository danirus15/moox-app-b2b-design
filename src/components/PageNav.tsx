"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { KLIEN, splitKlien, withKlien, type ClientId } from "@/lib/klien";

type Page = { href: string; label: string };
type Category = { title: string; pages: Page[] };

const mooxSections: Category[] = [
  {
    title: "Login",
    pages: [
      { href: "/moox", label: "Splash Screen" },
      { href: "/onboarding/login", label: "Welcome" },
      { href: "/onboarding/login?step=phone", label: "Phone Number" },
      { href: "/onboarding/login?step=otp", label: "OTP Verification" },
      { href: "/onboarding/register", label: "Sign Up" },
      { href: "/onboarding/register/success", label: "Sign Up Success" },
    ],
  },
  {
    title: "Onboarding",
    pages: [
      { href: "/moox/connect", label: "No Glasses Found" },
      { href: "/moox/pairing", label: "Connect (Permissions)" },
      { href: "/moox/searching", label: "Searching" },
      { href: "/moox/searching?result=notfound", label: "Not Found" },
      { href: "/moox/connected", label: "Connected" },
    ],
  },
  {
    title: "Device",
    pages: [
      { href: "/moox/device", label: "Dashboard" },
      { href: "/moox/album", label: "Album" },
      { href: "/moox/devices", label: "My Devices" },
      { href: "/profile", label: "Profile / Settings" },
      { href: "/moox/album?album=empty", label: "Album (Empty)" },
      { href: "/moox/explore/pov-videos", label: "Explore Article" },
      { href: "/moox/device?state=disconnected", label: "Disconnected" },
      { href: "/moox/device?album=empty", label: "Empty Album" },
    ],
  },
  {
    title: "AI Chat",
    pages: [
      { href: "/moox/ai", label: "Empty State" },
      { href: "/moox/ai?demo=text", label: "Pertanyaan Text" },
      { href: "/moox/ai?demo=foto", label: "Action Request Foto" },
      { href: "/moox/ai?demo=analisa", label: "Analisa Foto" },
    ],
  },
  {
    title: "Battery",
    pages: [
      { href: "/moox/device?battery=low", label: "Battery Low" },
      { href: "/moox/device?battery=charging", label: "Battery Charging" },
      { href: "/moox/device?battery=empty", label: "Battery Empty" },
    ],
  },
  {
    title: "Notifications",
    pages: [
      { href: "/moox/device?notif=storage", label: "Storage Full" },
      { href: "/moox/device?notif=lowbat", label: "Low Battery" },
      { href: "/moox/device?notif=tready", label: "Import Ready" },
      { href: "/moox/device?notif=tready&wifi=connected", label: "Import Warning (WiFi On)" },
      { href: "/moox/device?notif=timporting", label: "Importing" },
      { href: "/moox/device?notif=tdone", label: "Import Success" },
      { href: "/moox/device?notif=tfailed", label: "Import Failed" },
    ],
  },
  {
    title: "Settings",
    pages: [
      { href: "/moox/device/settings", label: "Device Settings" },
      { href: "/moox/device/settings/name", label: "Device Name" },
      { href: "/moox/device/settings/firmware", label: "Firmware" },
      { href: "/moox/device/settings/warranty", label: "Warranty Period" },
      { href: "/moox/device/settings/recording", label: "Recording Settings" },
      { href: "/moox/device/settings/guide", label: "Device Guide" },
    ],
  },
];

// Obrolan AI yang khusus untuk setiap klien (lihat demoMessages di moox/ai).
const aiPages: Record<ClientId, Page[]> = {
  ekspedisi: [
    { href: "/moox/ai?demo=ek-scan", label: "Scan Resi" },
    { href: "/moox/ai?demo=ek-receiver", label: "Info Penerima" },
    { href: "/moox/ai?demo=ek-route", label: "Rute Tercepat" },
    { href: "/moox/ai?demo=ek-priority", label: "Prioritas Antar" },
    { href: "/moox/ai?demo=ek-proof", label: "Bukti Pengiriman" },
  ],
  byd: [
    { href: "/moox/ai?demo=byd-id", label: "Identifikasi Mesin" },
    { href: "/moox/ai?demo=byd-guide", label: "Panduan Mesin" },
    { href: "/moox/ai?demo=byd-status", label: "Status Mesin" },
    { href: "/moox/ai?demo=byd-oee", label: "Mesin di Bawah Target" },
    { href: "/moox/ai?demo=byd-temp", label: "Suhu Oven" },
    { href: "/moox/ai?demo=byd-schedule", label: "Jadwal Perawatan" },
  ],
  janjijiwa: [
    { href: "/moox/ai?demo=stok", label: "Cek Stok" },
    { href: "/moox/ai?demo=lokasi", label: "Lokasi Barang" },
    { href: "/moox/ai?demo=multi", label: "Stok Semua Gudang" },
    { href: "/moox/ai?demo=layout", label: "Layout Gudang" },
    { href: "/moox/ai?demo=menipis", label: "Stok Menipis" },
  ],
  protelindo: [
    { href: "/moox/ai?demo=pt-id", label: "Identifikasi BTS" },
    { href: "/moox/ai?demo=pt-name", label: "Nama Site" },
    { href: "/moox/ai?demo=pt-vendor", label: "Vendor Perangkat" },
    { href: "/moox/ai?demo=pt-cabinet", label: "Isi Kabinet" },
    { href: "/moox/ai?demo=pt-list", label: "Daftar Perangkat" },
  ],
  indomaret: [],
};

// Sidebar shows the Version 1 Moox screens, split per client type.
// Alt 1 = the current Moox design; Alt 2 = a new direction (no pages yet).
type Alt = "alt1" | "alt2";
const altLabels: Record<Alt, string> = { alt1: "Alt 1", alt2: "Alt 2" };
const listedKlien = KLIEN.filter((k) => k.listed);

/** Semua halaman satu klien, dengan awalan URL klien tersebut. */
const sectionsFor = (slug: string, client: ClientId): Category[] =>
  mooxSections.map((c) => ({
    title: c.title,
    pages: (c.title === "AI Chat" ? [...c.pages, ...aiPages[client]] : c.pages).map((p) => ({
      ...p,
      href: withKlien(slug, p.href),
    })),
  }));

export default function PageNav() {
  const pathname = usePathname();
  const qs = useSearchParams().toString();
  const current = qs ? `${pathname}?${qs}` : pathname;
  const { slug: activeSlug } = splitKlien(pathname);

  const activeKlien = listedKlien.find((k) => k.slug === activeSlug);

  // Sidebar berisi daftar halaman klien yang sedang dibuka. Tombol kembali menampilkan daftar kategori
  // tanpa pindah halaman; begitu klien lain dibuka, slug berubah dan daftar halamannya langsung tampil.
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const klien = activeKlien && menuAt !== activeKlien.slug ? activeKlien : undefined;
  const [alt, setAlt] = useState<Alt>("alt1");

  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-screen w-60 flex-col border-r border-black/10 bg-white/80 p-4 backdrop-blur lg:flex dark:border-white/10 dark:bg-neutral-900/80">
      <p className="mb-3 px-2">
        <span className="block text-xs font-bold uppercase tracking-wider text-neutral-500">Version 1</span>
        <span className="block text-xs text-neutral-400">Moox per jenis klien</span>
      </p>

      {/* Alt 1 / Alt 2 switch */}
      <div className="mb-3 flex rounded-full bg-black/5 p-1 dark:bg-white/10">
        {(Object.keys(altLabels) as Alt[]).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAlt(a)}
            className={`flex-1 rounded-full py-1.5 text-xs font-bold transition-colors ${
              alt === a
                ? "bg-white text-neutral-800 shadow-sm dark:bg-white/20 dark:text-white"
                : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            }`}
          >
            {altLabels[a]}
          </button>
        ))}
      </div>

      {alt === "alt2" ? (
        <p className="rounded-xl border border-dashed border-black/15 px-3 py-6 text-center text-xs text-neutral-400 dark:border-white/15">
          No pages in {altLabels[alt]} yet.
        </p>
      ) : klien ? (
        // data-client: warna mengikuti tema klien
        <nav key={klien.slug} aria-label={`Halaman ${klien.label}`} data-client={klien.client} className="flex min-h-0 flex-1 flex-col">
          <button
            type="button"
            aria-label="Kembali ke kategori klien"
            onClick={() => setMenuAt(klien.slug)}
            className="flex w-full shrink-0 items-center gap-2 rounded-xl bg-[var(--acc)] px-2.5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            {klien.label}
          </button>
          <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {sectionsFor(klien.slug, klien.client).map((section) => (
              <div key={section.title}>
                <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-neutral-500">{section.title}</p>
                <div className="flex flex-col gap-0.5">
                  {section.pages.map((p) => (
                    <Link
                      key={p.href}
                      href={p.href}
                      aria-current={p.href === current ? "page" : undefined}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                        p.href === current
                          ? "bg-[var(--tint)] text-[var(--acc)] dark:bg-[var(--acc)] dark:text-white"
                          : "text-neutral-700 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10"
                      }`}
                    >
                      {p.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>
      ) : (
        <nav aria-label="Jenis klien" className="flex flex-col gap-1.5">
          {listedKlien.map((k) => {
            const active = k.slug === activeSlug;
            return (
              <Link
                key={k.slug}
                data-client={k.client}
                // Klien yang sedang dibuka: cukup tampilkan lagi daftar halamannya, tanpa pindah halaman
                href={active ? current : `/${k.slug}/moox/device`}
                onClick={() => active && setMenuAt(null)}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[var(--acc)] text-white"
                    : "text-neutral-700 hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${active ? "bg-white" : "bg-[var(--acc)]"}`} />
                  {k.label}
                </span>
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
            );
          })}
        </nav>
      )}
    </aside>
  );
}
