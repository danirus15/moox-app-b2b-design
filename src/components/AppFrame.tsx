"use client";

import { usePathname } from "next/navigation";
import { splitKlien } from "@/lib/klien";

/** Halaman web (bukan layar HP), tampil selebar layar di samping sidebar. */
export const isWebPage = (path: string) => path === "/preview" || path === "/dashboard" || path.startsWith("/dashboard/");

/**
 * Bingkai halaman: kolom selebar HP untuk layar aplikasi, atau selebar layar untuk dashboard web.
 * `nav` adalah bottom nav aplikasi, hanya dipasang di bingkai HP.
 */
export default function AppFrame({ children, nav }: { children: React.ReactNode; nav: React.ReactNode }) {
  const { path } = splitKlien(usePathname());

  if (isWebPage(path)) return <div className="min-h-screen bg-page lg:pl-60">{children}</div>;

  return (
    // Full-screen di mobile, kolom selebar HP di layar besar
    <div className="relative mx-auto h-screen w-full max-w-[402px] overflow-hidden bg-card">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto overflow-x-hidden">{children}</div>
      {nav}
    </div>
  );
}
