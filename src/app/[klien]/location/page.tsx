import type { Metadata } from "next";
import { KacamatamooWordmark } from "@/components/Wordmark";
import StoreFinder from "./StoreFinder";

export const metadata: Metadata = {
  title: "Location — Kacamatamoo",
};

export default function LocationPage() {
  return (
    <main className="min-h-full bg-[#cde8f8] pb-36 dark:bg-page">
      <div className="px-5 pt-12">
        <header className="text-center">
          <KacamatamooWordmark className="text-3xl" />
          <p className="text-base font-medium text-neutral-500">Location</p>
        </header>

        <StoreFinder />
      </div>
    </main>
  );
}
