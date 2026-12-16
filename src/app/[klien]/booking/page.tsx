"use client";

import { Suspense, useState } from "react";
import Link from "@/components/KlienLink";
import { useSearchParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon, SearchIcon, ChevronRightIcon } from "@/components/icons";
import { stores, getStore, formatDate } from "@/data/booking";
import { blueCard } from "@/components/cardStyles";

function StoreSelect({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (id: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = getStore(value);
  const filtered = stores.filter((s) =>
    `${s.name} ${s.city}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-3 border-b-2 bg-transparent pb-3 pt-1 text-left transition ${
          error ? "border-red-400" : "border-teal"
        }`}
      >
        <span
          className={`min-w-0 truncate text-[22px] font-medium tracking-tight ${selected ? "text-ink" : "text-ink/25"}`}
        >
          {selected ? selected.name : "Choose a store"}
        </span>
        <ChevronRightIcon
          className={`h-5 w-5 shrink-0 text-ink/40 transition-transform ${open ? "rotate-90" : ""}`}
        />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-20"
          />
          <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-card shadow-xl">
            <div className="flex items-center gap-2 border-b border-line px-3">
              <SearchIcon className="h-4 w-4 text-ink/40" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search store or city…"
                className="w-full bg-transparent py-3 text-sm text-ink outline-none placeholder:text-ink/40"
              />
            </div>
            <ul className="max-h-60 overflow-y-auto">
              {filtered.length === 0 ? (
                <li className="px-4 py-4 text-sm text-ink/45">No store found</li>
              ) : (
                filtered.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(s.id);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex w-full flex-col px-4 py-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5 ${
                        s.id === value ? "bg-[#16b0b8]/10" : ""
                      }`}
                    >
                      <span className="text-sm font-semibold text-ink">{s.name}</span>
                      <span className="text-xs text-ink/50">{s.city} · {s.address}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      )}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}

function BookingInner() {
  const router = useKlienRouter();
  const searchParams = useSearchParams();
  const today = new Date().toISOString().slice(0, 10);
  const [storeId, setStoreId] = useState(() => getStore(searchParams.get("store") ?? undefined)?.id ?? "");
  const [date, setDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!storeId) errs.store = "Choose a store";
    if (!date) errs.date = "Choose a date";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    // TODO: kirim booking ke API
    setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, 900);
  }

  const store = getStore(storeId);

  const header = (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Back"
        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white shadow-sm backdrop-blur-md"
      >
        <ArrowLeftIcon className="h-5 w-5" />
      </button>
      <h1 className="text-2xl font-semibold text-white">Book Eye Check</h1>
    </div>
  );

  if (done) {
    return (
      <main className="min-h-full bg-brand-header pb-16">
        <div className="px-5 pt-12">
          {header}
          <div className="mt-16 flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#17a93a]/10">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#1ACED3] to-[#0b7a80] shadow-md">
                <svg viewBox="0 0 24 24" className="h-8 w-8 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-ink">Booking Confirmed</h2>
            <p className="mt-2 max-w-[20rem] text-sm text-ink/55">
              Your eye check is confirmed. See you at the store!
            </p>

            <div className="mt-6 w-full rounded-3xl bg-card p-5 text-left shadow-sm">
              <p className="text-base font-semibold text-ink">{store?.name}</p>
              <p className="text-sm text-ink/55">{store?.address}</p>
              <div className="mt-3 border-t border-line pt-3 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-ink/55">Date</span>
                  <span className="font-medium text-ink">{formatDate(date)}</span>
                </div>
              </div>
            </div>

            <Link
              href="/profile/bookings"
              className="mt-6 w-full rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-4 text-center text-lg font-semibold text-white shadow-lg"
            >
              View My Bookings
            </Link>
            <Link href="/home" className="mt-3 text-sm font-semibold text-ink/50">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-brand-header pb-16">
      <div className="px-5 pt-12">
        {header}
        <p className="mt-4 text-sm text-white/85">
          Free eye check with our optometrist. Pick a location and date.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6">
          <section className={`${blueCard} space-y-6 p-5`}>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Store Location</label>
            <StoreSelect
              value={storeId}
              onChange={(id) => {
                setStoreId(id);
                setErrors((p) => ({ ...p, store: "" }));
              }}
              error={errors.store}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Date</label>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((p) => ({ ...p, date: "" }));
              }}
              className={`w-full border-b-2 bg-transparent pb-3 pt-1 text-[22px] font-medium tracking-tight text-ink caret-teal outline-none transition ${
                errors.date ? "border-red-400" : "border-teal"
              } ${date ? "" : "text-ink/25"}`}
            />
            {errors.date && <p className="mt-2 text-sm text-red-500">{errors.date}</p>}
          </div>

          </section>

          <button
            type="submit"
            disabled={loading}
            className="mt-7 w-full rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Processing…" : "Book Now"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<main className="min-h-full bg-brand-header" />}>
      <BookingInner />
    </Suspense>
  );
}
