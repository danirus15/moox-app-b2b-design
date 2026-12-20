"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isWebPage } from "@/components/AppFrame";
import { ChevronLeftIcon } from "@/components/icons";
import { dashboardSections, generalSections, roleSections, type Category } from "@/data/pages";
import { getRole } from "@/data/roles";
import { useClient, useKlienSlug } from "@/lib/client";
import { getKlien, splitKlien, withKlien } from "@/lib/klien";

/** Ukuran layar asli (HP atau web), lalu diperkecil jadi thumbnail. */
const PHONE = { w: 402, h: 874, scale: 0.44 };
const WEB = { w: 1280, h: 800, scale: 0.292 };

/** preview=1 menahan halaman yang pindah sendiri (splash) supaya thumbnail tidak kabur. */
const frameSrc = (href: string) => `${href}${href.includes("?") ? "&" : "?"}preview=1`;

/** Satu halaman: judul pendek di atas, isi halaman asli di dalam bingkai. */
function Thumb({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [load, setLoad] = useState(false);
  const { w, h, scale } = isWebPage(splitKlien(href.split("?")[0]).path) ? WEB : PHONE;

  // Halaman di-render hanya saat mendekati layar; semua sekaligus terlalu berat.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Link ref={ref} href={href} className="group block" style={{ width: w * scale }}>
      <p className="mb-1.5 truncate text-[11px] font-medium text-ink/55 transition-colors group-hover:text-[var(--acc)]">{label}</p>
      <div
        className="overflow-hidden rounded-[16px] bg-card ring-1 ring-black/10 transition group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:ring-2 group-hover:ring-[var(--acc)] dark:ring-white/15"
        style={{ width: w * scale, height: h * scale }}
      >
        {load && (
          <iframe
            src={frameSrc(href)}
            title={label}
            width={w}
            height={h}
            loading="lazy"
            tabIndex={-1}
            className="pointer-events-none origin-top-left border-0"
            style={{ transform: `scale(${scale})` }}
          />
        )}
      </div>
    </Link>
  );
}

/** Papan preview semua halaman klien (dan role, kalau dibuka dari dashboard role). */
export default function PagePreview() {
  const slug = useKlienSlug();
  const client = useClient();
  const role = getRole(client, useSearchParams().get("role") ?? undefined);

  const sections: Category[] = [
    ...(role ? roleSections(slug, role) : []),
    ...dashboardSections(slug, client),
    ...generalSections(slug, client),
  ];
  const total = sections.reduce((n, s) => n + s.pages.length, 0);
  const back = withKlien(slug, role ? `/role/${role.slug}` : "/moox/device");

  return (
    <main className="min-h-screen bg-[#eceef2] px-4 pb-16 pt-8 sm:px-6 dark:bg-[#0b1020]">
      <header className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        <Link
          href={back}
          aria-label="Kembali"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink shadow-sm ring-1 ring-black/5 transition hover:bg-[var(--tint)] hover:text-[var(--acc)] dark:ring-white/10"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold leading-tight text-ink">Preview Semua Halaman</h1>
          <p className="text-[13px] text-ink/55">
            {getKlien(slug)?.label}
            {role ? ` · ${role.no} ${role.name}` : ""} · {total} halaman · klik salah satu untuk membukanya
          </p>
        </div>
      </header>

      {sections.map((section) => (
        <section key={section.title} className="mb-9">
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-ink/45">{section.title}</h2>
          <div className="flex flex-wrap items-start gap-x-4 gap-y-6 sm:gap-x-5">
            {section.pages.map((p) => (
              <Thumb key={p.href} href={p.href} label={p.label} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
