import { notFound } from "next/navigation";
import { getKlien } from "@/lib/klien";

/** Halaman ini tidak ada untuk klien dengan noAlbum (lihat lib/klien.ts). */
export default async function AlbumLayout({ children, params }: LayoutProps<"/[klien]/moox/album">) {
  if (getKlien((await params).klien)?.noAlbum) notFound();
  return children;
}
