"use client";

import Link from "@/components/KlienLink";
import { useParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { CalendarDays, ChevronRight, Eye, MapPin, Navigation } from "lucide-react";
import { ArrowLeftIcon } from "@/components/icons";
import { blueCard, tileLabel, tileValue } from "@/components/cardStyles";
import { getBooking, getStore, formatShortDate, statusStyle } from "@/data/booking";
import { getEyeCheckByBooking } from "@/data/eyecheck";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className="shrink-0 text-sm text-ink/55">{label}</span>
      <span className="text-right text-sm font-semibold text-[#1A1D50] dark:text-ink">{value}</span>
    </div>
  );
}

const sectionLabel = "mb-3 px-1 text-sm font-bold text-[#1A1D50]/60 dark:text-ink/50";
const divider = "my-5 h-px bg-[#2a78d8]/25 dark:bg-[#01D3E6]/25";

export default function BookingDetailPage() {
  const router = useKlienRouter();
  const params = useParams<{ id: string }>();
  const booking = getBooking(params.id);
  const store = getStore(booking?.storeId);
  const eyeCheck = booking ? getEyeCheckByBooking(booking.id) : undefined;

  if (!booking) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center bg-page px-6 text-center">
        <p className="text-md font-semibold text-ink">Booking not found</p>
        <Link
          href="/profile/bookings"
          className="mt-4 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Back to Bookings
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-brand-header pb-36">
      <div className="space-y-5 px-5 pt-12">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Back"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white shadow-sm backdrop-blur-md"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-semibold text-white">Booking Detail</h1>
        </div>

        {/* One card; sections separated by lines */}
        <section className={blueCard}>
          {/* Status + service */}
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-bold text-[#1A1D50]/60 dark:text-ink/50">Status</span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[booking.status]}`}>
              {booking.status}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3 px-1">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--acc)] text-white">
              <Eye className="h-6 w-6" />
            </span>
            <div>
              <p className="text-base font-semibold text-[#1A1D50] dark:text-ink">Free Eye Check</p>
              <p className="text-xs text-ink/55">Eye examination by an optometrist</p>
            </div>
          </div>

          <div className={divider} />

          {/* Schedule + location */}
          <h2 className={sectionLabel}>Schedule</h2>
          <div className="px-1">
            <p className={tileLabel}>
              <CalendarDays className="h-4 w-4" /> Date
            </p>
            <p className={tileValue}>{formatShortDate(booking.date)}</p>
          </div>
          <div className="mt-4 border-t border-[#2a78d8]/20 dark:border-[#01D3E6]/20 px-1 pt-4">
            <p className={tileLabel}>
              <MapPin className="h-4 w-4" /> Location
            </p>
            <p className="mt-1.5 text-base font-semibold text-[#1A1D50] dark:text-ink">{store?.name}</p>
            <p className="mt-0.5 text-sm text-ink/60">{store?.address}</p>
            <Link
              href="/location"
              className="mt-3 flex items-center justify-center gap-2 rounded-full border border-[#2a78d8]/40 dark:border-[#01D3E6]/40 py-2.5 text-sm font-semibold text-[var(--acc)]"
            >
              <Navigation className="h-4 w-4" />
              Get Directions
            </Link>
          </div>

          <div className={divider} />

          {/* Booking info */}
          <h2 className={`${sectionLabel} mb-1`}>Booking Info</h2>
          <div className="px-1">
            <Row label="Booking No." value={booking.id} />
            <Row label="Service" value="Eye Check" />
          </div>

          {/* Eye check result (completed bookings) */}
          {eyeCheck && (
            <>
              <div className={divider} />
              <Link
                href={`/profile/eye-check/${eyeCheck.id}`}
                className="flex items-center justify-between px-1 transition active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--acc)]/15 text-[var(--acc)]">
                    <Eye className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--acc)]">Eye Check Result</p>
                    <p className="text-xs text-ink/50">View your eye examination result</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[var(--acc)]" />
              </Link>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
