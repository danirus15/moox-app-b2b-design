import { notFound } from "next/navigation";
import { getKlien } from "@/lib/klien";

/** Halaman ini tidak ada untuk klien dengan noAlbum (lihat lib/klien.ts). */
export default async function ExploreLayout({ children, params }: LayoutProps<"/[klien]/moox/explore">) {
  if (getKlien((await params).klien)?.noAlbum) notFound();
  return children;
}
