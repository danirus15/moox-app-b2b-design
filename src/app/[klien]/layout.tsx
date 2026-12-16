import { notFound } from "next/navigation";
import { KLIEN, getKlien } from "@/lib/klien";

export function generateStaticParams() {
  return KLIEN.map((k) => ({ klien: k.slug }));
}

/** Memasang tema klien (variabel warna di globals.css) untuk semua halaman di bawah /[klien]. */
export default async function KlienLayout({ children, params }: LayoutProps<"/[klien]">) {
  const klien = getKlien((await params).klien);
  if (!klien) notFound();
  return (
    <div data-client={klien.client} className="contents">
      {children}
    </div>
  );
}
