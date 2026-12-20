import type { Metadata } from "next";
import { Suspense } from "react";
import PagePreview from "@/components/PagePreview";

export const metadata: Metadata = { title: "Preview Semua Halaman — MOOX" };

/** Papan preview semua halaman klien; ?role=<slug> menambahkan halaman role itu di paling atas. */
export default function PreviewPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#eceef2] dark:bg-[#0b1020]" />}>
      <PagePreview />
    </Suspense>
  );
}
