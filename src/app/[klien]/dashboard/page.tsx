import type { Metadata } from "next";
import { Suspense } from "react";
import WebDashboard from "@/components/WebDashboard";

export const metadata: Metadata = { title: "Dashboard Web — MOOX" };

/** Dashboard web per jenis klien (portal operasional). Isi dan tab mengikuti klien di URL. */
export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-page" />}>
      <WebDashboard />
    </Suspense>
  );
}
