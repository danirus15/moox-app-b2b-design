"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { getRoles, type Role } from "@/data/roles";
import { getKlien, KLIEN, splitKlien, withKlien, type ClientId } from "@/lib/klien";

type Page = { href: string; label: string; /** halaman album atau artikel */ album?: boolean };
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
      { href: "/moox/album", label: "Album", album: true },
      { href: "/moox/devices", label: "My Devices" },
      { href: "/profile", label: "Profile / Settings" },
      { href: "/moox/album?album=empty", label: "Album (Empty)", album: true },
      { href: "/moox/explore/pov-videos", label: "Explore Article", album: true },
      { href: "/moox/device?state=disconnected", label: "Disconnected" },
      { href: "/moox/device?album=empty", label: "Empty Album", album: true },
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
// Disembunyikan dulu; ubah ke true untuk menampilkan tombol Alt 1 / Alt 2 lagi.
const SHOW_ALT_SWITCH: boolean = false;
const listedKlien = KLIEN.filter((k) => k.listed);

const withPrefix = (slug: string, sections: Category[]): Category[] =>
  sections.map((c) => ({ ...c, pages: c.pages.map((p) => ({ ...p, href: withKlien(slug, p.href) })) }));

/** Halaman umum satu klien (login, device, pengaturan, dan obrolan AI klien). */
const generalSections = (slug: string, client: ClientId): Category[] =>
  withPrefix(
    slug,
    mooxSections.map((c) => ({
      ...c,
      pages: [...c.pages, ...(c.title === "AI Chat" ? aiPages[client] : [])].filter((p) => !p.album || !getKlien(slug)?.noAlbum),
    })),
  );

/** Halaman yang ditangani satu role: dashboard, skenario AI lewat kacamata, dan asisten AI. */
const roleSections = (slug: string, r: Role): Category[] =>
  withPrefix(slug, [
    { title: "Dashboard", pages: [{ href: `/role/${r.slug}`, label: `Dashboard ${r.name}` }] },
    { title: "Skenario Kacamata", pages: r.features.map((f) => ({ href: `/role/${r.slug}/${f.slug}`, label: f.name })) },
    {
      title: "Asisten AI",
      pages: [
        { href: `/role/${r.slug}/ai`, label: r.ai },
        ...r.flows.map((f, i) => ({ href: `/role/${r.slug}/ai?demo=${i + 1}`, label: f.label })),
      ],
    },
  ]);

/** Tingkat sidebar: kategori klien → role (kalau klien punya role) → daftar halaman. */
type Level = "klien" | "role" | "pages";

/** Baris menu yang membuka tingkat berikutnya. */
function MenuRow({ href, active, onClick, dot, children }: { href: string; active: boolean; onClick?: () => void; dot?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
        active ? "bg-[var(--acc)] text-white" : "text-neutral-700 hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10"
      }`}
    >
      <span className="flex items-center gap-2.5">
        {dot && <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${active ? "bg-white" : "bg-[var(--acc)]"}`} />}
        {children}
      </span>
      <ChevronRightIcon className="h-4 w-4 shrink-0" />
    </Link>
  );
}

function BackRow({ label, children, onClick }: { label: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex w-full shrink-0 items-center gap-2 rounded-xl bg-[var(--acc)] px-2.5 py-2.5 text-left text-sm font-semibold text-white transition-opacity hover:opacity-90"
    >
      <ChevronLeftIcon className="h-4 w-4 shrink-0" />
      {children}
    </button>
  );
}

export default function PageNav() {
  const pathname = usePathname();
  const qs = useSearchParams().toString();
  const current = qs ? `${pathname}?${qs}` : pathname;
  const { slug: activeSlug, path } = splitKlien(pathname);

  const klien = listedKlien.find((k) => k.slug === activeSlug);
  const roles = klien ? getRoles(klien.client) : [];
  const role = roles.find((r) => r.slug === (path.startsWith("/role/") ? path.split("/")[2] : undefined));

  // Tingkat mengikuti URL. Tombol kembali hanya menaikkan tingkat sidebar tanpa pindah halaman, dan
  // berlaku selama masih di klien/role yang sama; begitu yang lain dibuka, sidebar mengikuti URL lagi.
  const place = `${activeSlug}/${role?.slug ?? (path === "/role" ? "role" : "umum")}`;
  const [manual, setManual] = useState<{ place: string; level: Level } | null>(null);
  const urlLevel: Level = !klien ? "klien" : roles.length > 0 && path === "/role" ? "role" : "pages";
  const level = klien && manual?.place === place ? manual.level : urlLevel;
  const go = (to: Level) => setManual({ place, level: to });
  const [alt, setAlt] = useState<Alt>("alt1");

  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-screen w-60 flex-col border-r border-black/10 bg-white/80 p-4 backdrop-blur lg:flex dark:border-white/10 dark:bg-neutral-900/80">
      <p className="mb-3 px-2">
        <span className="block text-xs font-bold uppercase tracking-wider text-neutral-500">MOOX</span>
        <span className="block text-xs text-neutral-400">Moox per jenis klien</span>
      </p>

      {/* Alt 1 / Alt 2 switch */}
      {SHOW_ALT_SWITCH && (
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
      )}

      {alt === "alt2" ? (
        <p className="rounded-xl border border-dashed border-black/15 px-3 py-6 text-center text-xs text-neutral-400 dark:border-white/15">
          No pages in {altLabels[alt]} yet.
        </p>
      ) : klien && level === "pages" ? (
        // data-client: warna mengikuti tema klien
        <nav key={place} aria-label={`Halaman ${role?.name ?? klien.label}`} data-client={klien.client} className="flex min-h-0 flex-1 flex-col">
          {roles.length > 0 ? (
            <BackRow label="Kembali ke daftar role" onClick={() => go("role")}>
              {role ? `${role.no} ${role.name}` : "Halaman Umum"}
            </BackRow>
          ) : (
            <BackRow label="Kembali ke kategori klien" onClick={() => go("klien")}>
              {klien.label}
            </BackRow>
          )}
          <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {(role ? roleSections(klien.slug, role) : generalSections(klien.slug, klien.client)).map((section) => (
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
      ) : klien && level === "role" ? (
        <nav aria-label={`Role ${klien.label}`} data-client={klien.client} className="flex min-h-0 flex-1 flex-col">
          <BackRow label="Kembali ke kategori klien" onClick={() => go("klien")}>
            {klien.label}
          </BackRow>
          <p className="px-3 pb-1 pt-4 text-[11px] font-bold uppercase tracking-wide text-neutral-500">Pilih role</p>
          <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
            {roles.map((r) => {
              const active = r.slug === role?.slug;
              return (
                <MenuRow key={r.slug} active={active} href={active ? current : withKlien(klien.slug, `/role/${r.slug}`)} onClick={() => active && go("pages")}>
                  <span className={active ? "text-white/80" : "text-neutral-500"}>{r.no}</span>
                  {r.name}
                </MenuRow>
              );
            })}
            <div className="mt-2 border-t border-black/10 pt-2 dark:border-white/10">
              <MenuRow
                active={!role && path !== "/role"}
                href={!role && path !== "/role" ? current : withKlien(klien.slug, "/moox/device")}
                onClick={() => !role && path !== "/role" && go("pages")}
              >
                Halaman Umum
              </MenuRow>
            </div>
          </div>
        </nav>
      ) : (
        <nav aria-label="Jenis klien" className="flex flex-col gap-1.5">
          {listedKlien.map((k) => {
            const active = k.slug === activeSlug;
            const hasRoles = getRoles(k.client).length > 0;
            return (
              <div key={k.slug} data-client={k.client}>
                <MenuRow
                  dot
                  active={active}
                  href={active ? current : withKlien(k.slug, hasRoles ? "/role" : "/moox/device")}
                  onClick={() => active && go(hasRoles ? "role" : "pages")}
                >
                  {k.label}
                </MenuRow>
              </div>
            );
          })}
        </nav>
      )}
    </aside>
  );
}
