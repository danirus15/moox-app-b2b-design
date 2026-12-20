"use client";

import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { dashboardSections, generalSections, roleSections } from "@/data/pages";
import { getPortal } from "@/data/portal";
import { getRoles } from "@/data/roles";
import { KLIEN, splitKlien, withKlien } from "@/lib/klien";

// Sidebar shows the Version 1 Moox screens, split per client type.
// Alt 1 = the current Moox design; Alt 2 = a new direction (no pages yet).
type Alt = "alt1" | "alt2";
const altLabels: Record<Alt, string> = { alt1: "Alt 1", alt2: "Alt 2" };
// Disembunyikan dulu; ubah ke true untuk menampilkan tombol Alt 1 / Alt 2 lagi.
const SHOW_ALT_SWITCH: boolean = false;
const listedKlien = KLIEN.filter((k) => k.listed);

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
  const params = useSearchParams();
  const qs = params.toString();
  const current = qs ? `${pathname}?${qs}` : pathname;
  const { slug: activeSlug, path } = splitKlien(pathname);

  const klien = listedKlien.find((k) => k.slug === activeSlug);
  const roles = klien ? getRoles(klien.client) : [];
  const onPreview = path === "/preview";
  // Role dari URL; halaman preview membawanya di ?role= supaya sidebar tetap di role yang sama.
  const roleSlug = path.startsWith("/role/") ? path.split("/")[2] : onPreview ? params.get("role") : undefined;
  const role = roles.find((r) => r.slug === roleSlug);
  const onDashboard = path === "/dashboard";
  const onUmum = !role && path !== "/role" && !onDashboard && !onPreview;

  // Tingkat mengikuti URL. Tombol kembali hanya menaikkan tingkat sidebar tanpa pindah halaman, dan
  // berlaku selama masih di klien/role yang sama; begitu yang lain dibuka, sidebar mengikuti URL lagi.
  const place = `${activeSlug}/${role?.slug ?? (path === "/role" ? "role" : onDashboard ? "dashboard" : onPreview ? "preview" : "umum")}`;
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
              {role ? `${role.no} ${role.name}` : onDashboard ? "Dashboard Web" : onPreview ? "Preview Halaman" : "Halaman Umum"}
            </BackRow>
          ) : (
            <BackRow label="Kembali ke kategori klien" onClick={() => go("klien")}>
              {klien.label}
            </BackRow>
          )}
          <Link
            href={withKlien(klien.slug, role ? `/preview?role=${role.slug}` : "/preview")}
            aria-current={onPreview ? "page" : undefined}
            className={`mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              onPreview ? "bg-[var(--acc)] text-white" : "bg-[var(--tint)] text-[var(--acc)] hover:opacity-85"
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={2} />
            Preview semua halaman
          </Link>
          <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {(role
              ? roleSections(klien.slug, role)
              : roles.length > 0
                ? // Klien dengan role: dashboard web dibuka dari daftar role, terpisah dari halaman umum
                  onDashboard
                  ? dashboardSections(klien.slug, klien.client)
                  : generalSections(klien.slug, klien.client)
                : [...dashboardSections(klien.slug, klien.client), ...generalSections(klien.slug, klien.client)]
            ).map((section) => (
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
            <div className="mt-2 flex flex-col gap-1 border-t border-black/10 pt-2 dark:border-white/10">
              {getPortal(klien.client) && (
                <MenuRow active={onDashboard} href={onDashboard ? current : withKlien(klien.slug, "/dashboard")} onClick={() => onDashboard && go("pages")}>
                  Dashboard Web
                </MenuRow>
              )}
              <MenuRow
                active={onUmum}
                href={onUmum ? current : withKlien(klien.slug, "/moox/device")}
                onClick={() => onUmum && go("pages")}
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
