"use client";

import { useParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { Eye } from "lucide-react";
import { ArrowLeftIcon } from "@/components/icons";
import { blueCard } from "@/components/cardStyles";
import { getEyeCheck } from "@/data/eyecheck";
import { getStore, formatShortDate } from "@/data/booking";
import type { EyeData } from "@/data/eyecheck";

function EyeRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-sm text-ink/55">{label}</span>
      <span className="text-sm font-semibold text-[#1A1D50] dark:text-ink">{value}</span>
    </div>
  );
}

/** One eye: big sphere value, then CYL / Axis / VA rows. */
function EyeTile({ title, data }: { title: string; data: EyeData }) {
  return (
    <div className="px-1">
      <p className="text-sm text-ink/55">{title}</p>
      <p className="mt-1 text-2xl font-bold text-[#1A1D50] dark:text-ink">{data.sphere}</p>
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">Sphere</p>
      <div className="mt-3 border-t border-[#2a78d8]/20 dark:border-[#01D3E6]/20 pt-1">
        <EyeRow label="CYL" value={data.cylinder} />
        <EyeRow label="Axis" value={`${data.axis}°`} />
        <EyeRow label="VA" value={data.va} />
      </div>
    </div>
  );
}

const sectionLabel = "mb-3 px-1 text-sm font-bold text-[#1A1D50]/60 dark:text-ink/50";
const divider = "my-5 h-px bg-[#2a78d8]/25 dark:bg-[#01D3E6]/25";

export default function EyeCheckDetailPage() {
  const router = useKlienRouter();
  const params = useParams<{ id: string }>();
  const ec = getEyeCheck(params.id);
  const store = getStore(ec?.storeId);

  if (!ec) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center bg-page px-6 text-center">
        <p className="text-md font-semibold text-ink">Record not found</p>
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
          <h1 className="text-2xl font-semibold text-white">Eye Check Result</h1>
        </div>

        {/* One card; sections separated by lines */}
        <section className={blueCard}>
          {/* Examination */}
          <div className="flex items-center gap-3 px-1">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--acc)] text-white">
              <Eye className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold text-[#1A1D50] dark:text-ink">Refraction Result</p>
              <p className="text-sm text-[#2f8f96]">{formatShortDate(ec.date)}</p>
              {store && <p className="text-xs text-ink/50">{store.name}</p>}
            </div>
          </div>

          <div className={divider} />

          {/* Both eyes */}
          <h2 className={sectionLabel}>Prescription</h2>
          <div className="grid grid-cols-2 divide-x divide-[#2a78d8]/25 dark:divide-[#01D3E6]/25">
            <div className="pr-4">
              <EyeTile title="OD (Right)" data={ec.od} />
            </div>
            <div className="pl-4">
              <EyeTile title="OS (Left)" data={ec.os} />
            </div>
          </div>

          <div className={divider} />

          {/* Measurements */}
          <h2 className={`${sectionLabel} mb-1`}>Measurements</h2>
          <div className="px-1">
            <EyeRow label="Pupillary Distance (PD)" value={`${ec.pd} mm`} />
            {ec.add && <EyeRow label="Addition (ADD)" value={ec.add} />}
          </div>

          {/* Notes */}
          {ec.notes && (
            <>
              <div className={divider} />
              <h2 className={`${sectionLabel} mb-2`}>Notes</h2>
              <p className="px-1 text-sm leading-relaxed text-[#1A1D50]/80 dark:text-ink/75">{ec.notes}</p>
            </>
          )}
        </section>

        <p className="pb-2 text-center text-xs text-ink/35">{ec.id}</p>
      </div>
    </main>
  );
}
