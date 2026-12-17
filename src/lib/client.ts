"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { getRole, type Role } from "@/data/roles";
import { DEFAULT_KLIEN, getKlien, withKlien, type ClientId } from "@/lib/klien";

export type { ClientId };

/** Klien industri (BYD, Protelindo) memakai skenario mesin/peralatan dan tema putih */
export const isIndustrial = (c: ClientId) => c === "byd" || c === "protelindo";

/** Slug klien dari URL (/[klien]/...). */
export function useKlienSlug(): string {
  const { klien } = useParams<{ klien?: string }>();
  return getKlien(klien)?.slug ?? DEFAULT_KLIEN;
}

/** Klien demo aktif: menentukan logo, warna, dan isi daftar. */
export function useClient(): ClientId {
  return getKlien(useKlienSlug())!.client;
}

/** Role user aktif dari URL (/[klien]/role/[role]), kalau ada. */
export function useRole(): Role | undefined {
  const { role } = useParams<{ role?: string }>();
  return getRole(useClient(), role);
}

/** Pengganti useRouter: push/replace ke path internal tetap berada di klien yang sedang dibuka. */
export function useKlienRouter() {
  const router = useRouter();
  const slug = useKlienSlug();
  return useMemo<typeof router>(
    () => ({
      ...router,
      push: (href, options) => router.push(withKlien(slug, href), options),
      replace: (href, options) => router.replace(withKlien(slug, href), options),
    }),
    [router, slug],
  );
}

export const CLIENT_LOGO: Record<ClientId, { src: string; alt: string; heightClass: string; /** logo gelap dibuat terang di dark mode */ darkClass?: string }> = {
  ekspedisi: { src: "/img/logo-jne.png", alt: "JNE Express", heightClass: "h-8", darkClass: "dark:invert dark:hue-rotate-180" },
  janjijiwa: { src: "/img/logo-janji-jiwa.png", alt: "Janji Jiwa", heightClass: "h-9" },
  byd: { src: "/img/logo-byd.png", alt: "BYD", heightClass: "h-5", darkClass: "dark:invert" },
  protelindo: { src: "/img/logo-protelindo.png", alt: "Protelindo", heightClass: "h-8", darkClass: "dark:invert dark:hue-rotate-180" },
  indomaret: { src: "/img/logo-indomaret.png", alt: "Indomaret", heightClass: "h-8" },
};
