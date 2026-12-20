import { getPortal, portalHref } from "@/data/portal";
import type { Role } from "@/data/roles";
import { getKlien, withKlien, type ClientId } from "@/lib/klien";

/** Daftar halaman demo, dipakai sidebar (PageNav) dan preview semua halaman. */
export type Page = { href: string; label: string; /** halaman album atau artikel */ album?: boolean };
export type Category = { title: string; pages: Page[] };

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

const withPrefix = (slug: string, sections: Category[]): Category[] =>
  sections.map((c) => ({ ...c, pages: c.pages.map((p) => ({ ...p, href: withKlien(slug, p.href) })) }));

/** Halaman umum satu klien (login, device, pengaturan, dan obrolan AI klien). */
export const generalSections = (slug: string, client: ClientId): Category[] =>
  withPrefix(
    slug,
    mooxSections.map((c) => ({
      ...c,
      pages: [...c.pages, ...(c.title === "AI Chat" ? aiPages[client] : [])].filter((p) => !p.album || !getKlien(slug)?.noAlbum),
    })),
  );

/** Dashboard web klien: satu link per tab (Ringkasan, tabel, Persetujuan). */
export const dashboardSections = (slug: string, client: ClientId): Category[] => {
  const portal = getPortal(client);
  return portal ? withPrefix(slug, [{ title: "Dashboard Web", pages: portal.tabs.map((t) => ({ href: portalHref(t.id), label: t.label })) }]) : [];
};

/** Halaman yang ditangani satu role: dashboard, skenario AI lewat kacamata, dan asisten AI. */
export const roleSections = (slug: string, r: Role): Category[] =>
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
