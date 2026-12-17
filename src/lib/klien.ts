/**
 * Kategori klien demo. Setiap kategori punya awalan URL sendiri, misalnya /ekspedisi/moox/device,
 * sehingga tema dan isi halaman ditentukan oleh URL (bukan localStorage).
 */
export type ClientId = "ekspedisi" | "byd" | "janjijiwa" | "protelindo" | "indomaret";

export type Klien = { slug: string; client: ClientId; label: string; /** tampil di sidebar */ listed: boolean; /** tanpa halaman album dan artikel */ noAlbum?: boolean };

export const KLIEN: Klien[] = [
  { slug: "ekspedisi", client: "ekspedisi", label: "Ekspedisi", listed: true, noAlbum: true },
  { slug: "pabrik-mesin", client: "byd", label: "Pabrik Mesin", listed: true },
  { slug: "stok-gudang", client: "janjijiwa", label: "Stok Gudang", listed: true },
  { slug: "petugas-lapangan", client: "protelindo", label: "Petugas Lapangan", listed: true },
  // Skenario rak toko Indomaret: tidak masuk kategori sidebar, tetap bisa dibuka lewat URL.
  { slug: "toko-ritel", client: "indomaret", label: "Toko Ritel", listed: false },
];

/** Dipakai untuk URL tanpa awalan klien (misalnya splash di "/"). */
export const DEFAULT_KLIEN = "stok-gudang";

export const getKlien = (slug: unknown) => KLIEN.find((k) => k.slug === slug);

/** Tambahkan awalan klien ke link internal. Link luar, anchor, dan yang sudah berawalan dibiarkan. */
export function withKlien(slug: string, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (getKlien(href.split(/[/?#]/)[1])) return href;
  return `/${slug}${href === "/" ? "" : href}`;
}

/** Pisahkan "/ekspedisi/moox/device" menjadi slug klien dan path aslinya ("/moox/device"). */
export function splitKlien(pathname: string): { slug?: string; path: string } {
  const slug = pathname.split("/")[1];
  return getKlien(slug) ? { slug, path: pathname.slice(slug.length + 1) || "/" } : { path: pathname };
}
