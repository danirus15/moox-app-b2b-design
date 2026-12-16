"use client";

import { useEffect, useState } from "react";

/** Contoh data rak toko Indomaret (demo). Lokasi = cabang toko tempat pengguna berada. */
type Kind = "rak" | "chiller" | "kasir";
type Shelf = {
  id: string;
  name: string;
  code: string;
  kind: Kind;
  items: number;
  empty: number;
  /** kepatuhan planogram, persen */
  compliance: number;
  note: string;
};
type Store = { id: string; name: string; addr: string; distance: string; shelves: Shelf[] };

const BASE: Shelf[] = [
  { id: "r1", name: "Rak Makanan Ringan", code: "R-01", kind: "rak", items: 86, empty: 2, compliance: 92, note: "Keripik kentang 68 g kosong" },
  { id: "r2", name: "Rak Mi Instan", code: "R-02", kind: "rak", items: 54, empty: 0, compliance: 97, note: "Sesuai planogram" },
  { id: "r3", name: "Rak Biskuit dan Roti", code: "R-03", kind: "rak", items: 72, empty: 1, compliance: 88, note: "Facing roti tawar kurang" },
  { id: "r4", name: "Rak Minuman Kemasan", code: "R-04", kind: "rak", items: 64, empty: 0, compliance: 95, note: "Sesuai planogram" },
  { id: "r5", name: "Rak Perawatan Diri", code: "R-05", kind: "rak", items: 98, empty: 3, compliance: 81, note: "Label harga promo belum dipasang" },
  { id: "r6", name: "Rak Kebutuhan Rumah", code: "R-06", kind: "rak", items: 76, empty: 0, compliance: 90, note: "Sesuai planogram" },
  { id: "c1", name: "Chiller Minuman Dingin", code: "CH-01", kind: "chiller", items: 48, empty: 1, compliance: 86, note: "Teh botol 350 ml kosong" },
  { id: "c2", name: "Chiller Susu dan Yoghurt", code: "CH-02", kind: "chiller", items: 36, empty: 2, compliance: 79, note: "2 SKU mendekati kedaluwarsa" },
  { id: "c3", name: "Freezer Es Krim", code: "FZ-01", kind: "chiller", items: 28, empty: 0, compliance: 94, note: "Suhu -18°C, normal" },
  { id: "k1", name: "Display Depan Kasir", code: "KS-01", kind: "kasir", items: 32, empty: 1, compliance: 84, note: "Materi promo gajian belum dipasang" },
  { id: "k2", name: "Rak Impulse Kasir 2", code: "KS-02", kind: "kasir", items: 24, empty: 0, compliance: 96, note: "Sesuai planogram" },
];

/** Variasi per cabang supaya angkanya berbeda */
const vary = (seed: number): Shelf[] =>
  BASE.map((s, i) => {
    const e = (i * 7 + seed) % 5 === 0 ? s.empty + 1 : Math.max(0, s.empty - ((i + seed) % 2));
    return { ...s, empty: e, compliance: Math.max(70, Math.min(99, s.compliance + ((i * 3 + seed * 5) % 9) - 4)) };
  });

const STORES: Store[] = [
  { id: "kemang", name: "Indomaret Kemang Raya", addr: "Jl. Kemang Raya No. 12, Jakarta Selatan", distance: "di dalam toko", shelves: BASE },
  { id: "tebet", name: "Indomaret Tebet Barat", addr: "Jl. Tebet Barat Dalam Raya, Jakarta Selatan", distance: "4,8 km", shelves: vary(2) },
  { id: "pancoran", name: "Indomaret Pancoran", addr: "Jl. Raya Pasar Minggu, Jakarta Selatan", distance: "6,1 km", shelves: vary(5) },
];

const TABS: { id: "semua" | Kind; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "rak", label: "Rak" },
  { id: "chiller", label: "Chiller" },
  { id: "kasir", label: "Area Kasir" },
];

function status(s: Shelf) {
  if (s.empty > 0) return { label: `${s.empty} kosong`, cls: "bg-[#ff4d4f]/12 text-[#e5383b]", bar: "bg-[#e5383b]", dot: "bg-[#e5383b]" };
  if (s.compliance < 90) return { label: "Perlu dirapikan", cls: "bg-[#f5a524]/15 text-[#c27c0e]", bar: "bg-[#f5a524]", dot: "bg-[#f5a524]" };
  return { label: "Sesuai", cls: "bg-[#17c964]/12 text-[#12a150]", bar: "bg-[var(--acc)]", dot: "bg-[#17c964]" };
}

const shadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)]";

export default function StoreShelves({ stickyTop = 0 }: { stickyTop?: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [storeId, setStoreId] = useState("kemang");
  const [detecting, setDetecting] = useState(true);
  const [auto, setAuto] = useState(true);
  const [sheet, setSheet] = useState(false);
  const store = STORES.find((s) => s.id === storeId)!;

  // Deteksi cabang tempat pengguna berada (demo: disimulasikan, hasilnya Kemang Raya)
  const detect = () => {
    setDetecting(true);
    setAuto(true);
    setTimeout(() => {
      setStoreId("kemang");
      setDetecting(false);
    }, 1400);
  };
  useEffect(() => {
    const t = setTimeout(() => setDetecting(false), 1400);
    return () => clearTimeout(t);
  }, []);

  const items = store.shelves.reduce((n, s) => n + s.items, 0);
  const empty = store.shelves.reduce((n, s) => n + s.empty, 0);
  const list = tab === "semua" ? store.shelves : store.shelves.filter((s) => s.kind === tab);

  return (
    <section className="mt-2">
      {/* ringkasan cabang */}
      <div className="px-5">
        <div className={`rounded-[28px] bg-white p-5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/45">Toko Cabang</p>
              {detecting ? (
                <div className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold text-ink/60">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--acc)]/25 border-t-[var(--acc)]" />
                  Mendeteksi lokasi kamu...
                </div>
              ) : (
                <h2 className="mt-0.5 text-[20px] font-semibold leading-tight text-ink">{store.name}</h2>
              )}
              <p className="mt-1 text-[12px] text-ink/55">
                {detecting ? "Mencari toko terdekat" : `${store.addr}${auto ? ", terdeteksi otomatis" : ", dipilih manual"}`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Atur lokasi toko"
              onClick={() => setSheet(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--acc)] transition active:scale-95"
            >
              <PinIcon className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink/45">Terakhir dicek 08.30 WIB lewat MOO Axela</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[var(--pg2)] px-3 py-2.5 dark:bg-white/5">
              <p className="text-[20px] font-bold text-ink">{items}</p>
              <p className="text-[11px] font-medium text-ink/55">Jumlah item</p>
            </div>
            <div className="rounded-2xl bg-[var(--tint)] px-3 py-2.5">
              <p className="text-[20px] font-bold text-[var(--acc)]">{store.shelves.length}</p>
              <p className="text-[11px] font-medium text-ink/55">Jumlah rak</p>
            </div>
            <div className="rounded-2xl bg-[#ff4d4f]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#e5383b]">{empty}</p>
              <p className="text-[11px] font-medium text-ink/55">Barang kosong</p>
            </div>
          </div>
        </div>
      </div>

      {/* filter section, menempel saat digulir */}
      <div className="sticky z-20 bg-[var(--pg)]/80 px-5 py-3 backdrop-blur-xl dark:bg-[#050d26]/60" style={{ top: stickyTop }}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id ? "bg-[var(--acc)] text-white" : `bg-white text-ink/60 ring-1 ring-black/[0.05] ${shadow} dark:bg-white/10`
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* daftar rak per section */}
      <ul className="flex flex-col gap-2.5 px-5 pb-6 pt-1">
        {list.map((s) => {
          const st = status(s);
          return (
            <li key={s.id} className={`flex items-center gap-3 rounded-[22px] bg-white p-3.5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                {s.kind === "chiller" ? <SnowIcon className="h-5 w-5" /> : s.kind === "kasir" ? <RegisterIcon className="h-5 w-5" /> : <ShelfIcon className="h-5 w-5" />}
                <span className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full ring-2 ring-white ${st.dot}`} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[14px] font-semibold text-ink">{s.name}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${st.cls}`}>{st.label}</span>
                </div>
                <p className="truncate text-[11px] text-ink/45">
                  {s.code} · {s.items} item
                </p>
                <p className="truncate text-[11px] text-ink/55">{s.note}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div className={`h-full rounded-full ${st.bar}`} style={{ width: `${s.compliance}%` }} />
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-ink">
                    {s.compliance}% <span className="font-medium text-ink/50">planogram</span>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* sheet pilih cabang */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setSheet(false)}>
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" />
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[402px] rounded-t-[28px] bg-white p-5 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.12)] dark:bg-[#161a22]">
            <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-ink/15" />
            <h3 className="text-[17px] font-semibold text-ink">Lokasi toko</h3>
            <p className="mt-0.5 text-[12px] text-ink/55">Pilih cabang, atau biarkan MOO mendeteksi lokasi kamu.</p>
            <button
              type="button"
              onClick={() => {
                setSheet(false);
                detect();
              }}
              className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-[var(--acc)] px-4 py-3 text-left text-white"
            >
              <CrosshairIcon className="h-5 w-5 shrink-0" />
              <span className="text-[14px] font-semibold">Deteksi lokasi saya</span>
            </button>
            <ul className="mt-3 flex flex-col gap-2">
              {STORES.map((s) => {
                const on = s.id === storeId;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setStoreId(s.id);
                        setAuto(false);
                        setDetecting(false);
                        setSheet(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                        on ? "bg-[var(--tint)] ring-1 ring-[var(--acc)]/30" : "bg-[var(--pg2)] dark:bg-white/5"
                      }`}
                    >
                      <PinIcon className={`h-5 w-5 shrink-0 ${on ? "text-[var(--acc)]" : "text-ink/40"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold text-ink">{s.name}</span>
                        <span className="block truncate text-[11px] text-ink/50">{s.addr}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-ink/45">{s.distance}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

const svg = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
function PinIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...svg} strokeWidth={2}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function CrosshairIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...svg} strokeWidth={2}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}
function ShelfIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...svg}>
      <path d="M4 3v18M20 3v18M4 8h16M4 14h16M4 20h16" />
      <path d="M7 6V5h3v1M13 12v-2h3v2M8 18v-2h2v2" />
    </svg>
  );
}
function SnowIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...svg}>
      <path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11" />
      <path d="M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" />
    </svg>
  );
}
function RegisterIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...svg}>
      <rect x="3" y="12" width="18" height="8" rx="2" />
      <path d="M6 12V6h8v6M9 9h2M7 16h2M11 16h2M15 16h2M17 12V9" />
    </svg>
  );
}
