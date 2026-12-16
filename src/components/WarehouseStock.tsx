"use client";

import { useEffect, useState } from "react";

/** Contoh data stok gudang bahan baku kopi (dipindai lewat kacamata MOO). */
type Category = "kopi" | "susu" | "pemanis" | "kemasan";
type Item = {
  id: string;
  name: string;
  sku: string;
  rack: string;
  category: Category;
  qty: number;
  min: number;
  unit: string;
};

const ITEMS: Item[] = [
  { id: "arabika", name: "Biji Kopi Arabika Gayo", sku: "KP-001", rack: "Rak A1", category: "kopi", qty: 128, min: 80, unit: "kg" },
  { id: "robusta", name: "Biji Kopi Robusta Temanggung", sku: "KP-002", rack: "Rak A2", category: "kopi", qty: 42, min: 80, unit: "kg" },
  { id: "blend", name: "Espresso House Blend", sku: "KP-003", rack: "Rak A3", category: "kopi", qty: 96, min: 60, unit: "kg" },
  { id: "uht", name: "Susu UHT Full Cream", sku: "SS-001", rack: "Chiller 1", category: "susu", qty: 340, min: 200, unit: "liter" },
  { id: "oat", name: "Susu Oat", sku: "SS-002", rack: "Chiller 1", category: "susu", qty: 36, min: 60, unit: "liter" },
  { id: "skm", name: "Krimer Kental Manis", sku: "SS-003", rack: "Rak B1", category: "susu", qty: 0, min: 48, unit: "kaleng" },
  { id: "aren", name: "Gula Aren Cair", sku: "PM-001", rack: "Rak C1", category: "pemanis", qty: 85, min: 50, unit: "liter" },
  { id: "hazelnut", name: "Sirup Hazelnut", sku: "PM-002", rack: "Rak C2", category: "pemanis", qty: 24, min: 20, unit: "botol" },
  { id: "karamel", name: "Sirup Karamel", sku: "PM-003", rack: "Rak C2", category: "pemanis", qty: 9, min: 20, unit: "botol" },
  { id: "cup", name: "Cup Plastik 16 oz", sku: "KM-001", rack: "Rak D1", category: "kemasan", qty: 4200, min: 3000, unit: "pcs" },
  { id: "lid", name: "Tutup Cup", sku: "KM-002", rack: "Rak D1", category: "kemasan", qty: 3900, min: 3000, unit: "pcs" },
  { id: "straw", name: "Sedotan", sku: "KM-003", rack: "Rak D2", category: "kemasan", qty: 6500, min: 5000, unit: "pcs" },
];

/** Gudang yang bisa dipilih. Lokasi pengguna dideteksi otomatis (demo: disimulasikan). */
type Warehouse = { id: string; name: string; area: string; distance: string };
const WAREHOUSES: Warehouse[] = [
  { id: "cikarang", name: "Janji Jiwa, Cikarang", area: "Kawasan Industri Jababeka, Cikarang", distance: "0,2 km" },
  { id: "bekasi", name: "Janji Jiwa, Bekasi", area: "Jl. Raya Narogong, Bekasi", distance: "14 km" },
  { id: "tangerang", name: "Janji Jiwa, Tangerang", area: "Pergudangan Cikokol, Tangerang", distance: "58 km" },
];

/** Stok yang berbeda di gudang lain (selain Cikarang, yang memakai angka di ITEMS). */
const STOCK_BY_WAREHOUSE: Record<string, Record<string, number>> = {
  bekasi: { arabika: 210, robusta: 95, blend: 44, uht: 520, oat: 120, skm: 36, aren: 62, hazelnut: 31, karamel: 26, cup: 6800, lid: 6500, straw: 9000 },
  tangerang: { arabika: 74, robusta: 130, blend: 88, uht: 180, oat: 64, skm: 60, aren: 41, hazelnut: 12, karamel: 22, cup: 2600, lid: 2400, straw: 7100 },
};

const TABS: { id: "semua" | Category; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "kopi", label: "Kopi" },
  { id: "susu", label: "Susu" },
  { id: "pemanis", label: "Pemanis" },
  { id: "kemasan", label: "Kemasan" },
];

const CAT_STYLE: Record<Category, { bg: string; text: string; label: string }> = {
  kopi: { bg: "bg-[#6b4226]/12", text: "text-[#6b4226]", label: "KP" },
  susu: { bg: "bg-[#7f9cc0]/15", text: "text-[#5b7ea3]", label: "SS" },
  pemanis: { bg: "bg-[#e0892b]/14", text: "text-[#c06d16]", label: "PM" },
  kemasan: { bg: "bg-[var(--acc2)]/14", text: "text-[var(--acc)]", label: "KM" },
};

const shadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)]";
const fmt = (n: number) => n.toLocaleString("id-ID");

function status(it: Item) {
  if (it.qty === 0) return { label: "Habis", cls: "bg-[#ff4d4f]/12 text-[#e5383b]", bar: "bg-[#e5383b]" };
  if (it.qty < it.min) return { label: "Menipis", cls: "bg-[#f5a524]/15 text-[#c27c0e]", bar: "bg-[#f5a524]" };
  return { label: "Aman", cls: "bg-[#17c964]/12 text-[#12a150]", bar: "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)]" };
}

export default function WarehouseStock({ stickyTop = 0 }: { stickyTop?: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [whId, setWhId] = useState("cikarang");
  const [detecting, setDetecting] = useState(true);
  const [auto, setAuto] = useState(true);
  const [sheet, setSheet] = useState(false);
  const wh = WAREHOUSES.find((w) => w.id === whId)!;

  // Deteksi gudang terdekat dari lokasi pengguna (demo: disimulasikan, hasilnya Cikarang)
  const detect = () => {
    setDetecting(true);
    setAuto(true);
    setTimeout(() => {
      setWhId("cikarang");
      setDetecting(false);
    }, 1400);
  };
  useEffect(() => {
    const t = setTimeout(() => setDetecting(false), 1400);
    return () => clearTimeout(t);
  }, []);

  const items = ITEMS.map((i) => ({ ...i, qty: STOCK_BY_WAREHOUSE[whId]?.[i.id] ?? i.qty }));
  const list = tab === "semua" ? items : items.filter((i) => i.category === tab);
  const low = items.filter((i) => i.qty > 0 && i.qty < i.min).length;
  const out = items.filter((i) => i.qty === 0).length;

  return (
    <section className="mt-2">
      {/* ringkasan gudang */}
      <div className="px-5">
        <div className={`rounded-[28px] bg-white p-5 ${shadow} dark:bg-white/10`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/45">Gudang Bahan Baku</p>
              {detecting ? (
                <div className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold text-ink/60">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--acc)]/30 border-t-[var(--acc)]" />
                  Mendeteksi lokasi kamu...
                </div>
              ) : (
                <h2 className="mt-0.5 text-[20px] font-semibold leading-tight text-ink">{wh.name}</h2>
              )}
              <p className="mt-1 text-[12px] text-ink/55">
                {detecting
                  ? "Mencari gudang terdekat"
                  : auto
                    ? `Terdeteksi otomatis, ${wh.distance} dari kamu`
                    : "Dipilih manual"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Atur lokasi gudang"
              onClick={() => setSheet(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--acc)]/10 text-[var(--acc)] transition active:scale-95"
            >
              <PinIcon className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink/45">Terakhir dipindai 08.12 WIB lewat MOO Axela</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[var(--pg)] px-3 py-2.5 dark:bg-white/5">
              <p className="text-[20px] font-bold text-ink">{items.length}</p>
              <p className="text-[11px] font-medium text-ink/55">Jenis barang</p>
            </div>
            <div className="rounded-2xl bg-[#f5a524]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#c27c0e]">{low}</p>
              <p className="text-[11px] font-medium text-ink/55">Menipis</p>
            </div>
            <div className="rounded-2xl bg-[#ff4d4f]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#e5383b]">{out}</p>
              <p className="text-[11px] font-medium text-ink/55">Habis</p>
            </div>
          </div>
        </div>
      </div>

      {/* filter kategori, menempel saat digulir */}
      <div className="sticky z-20 bg-[var(--pg)]/70 px-5 py-3 backdrop-blur-xl dark:bg-[#050d26]/60" style={{ top: stickyTop }}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] text-white shadow-[0_6px_14px_-8px_rgb(var(--acc-rgb)_/_0.8)]"
                  : `bg-white text-ink/60 ${shadow} dark:bg-white/10`
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* daftar barang */}
      <ul className="flex flex-col gap-2.5 px-5 pb-6 pt-1">
        {list.map((it) => {
          const s = status(it);
          const c = CAT_STYLE[it.category];
          const pct = Math.min(100, Math.round((it.qty / (it.min * 1.6)) * 100));
          return (
            <li key={it.id} className={`flex items-center gap-3 rounded-[22px] bg-white p-3.5 ${shadow} dark:bg-white/10`}>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[12px] font-bold ${c.bg} ${c.text}`}>
                {c.label}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[14px] font-semibold text-ink">{it.name}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${s.cls}`}>{s.label}</span>
                </div>
                <p className="text-[11px] text-ink/45">
                  {it.sku} · {it.rack}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-ink">
                    {fmt(it.qty)} <span className="font-medium text-ink/50">{it.unit}</span>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* sheet atur lokasi gudang */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setSheet(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[402px] rounded-t-[28px] bg-white p-5 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] dark:bg-[#161a22]"
          >
            <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-ink/15" />
            <h3 className="text-[17px] font-semibold text-ink">Lokasi gudang</h3>
            <p className="mt-0.5 text-[12px] text-ink/55">Pilih gudang, atau biarkan MOO mendeteksi lokasi kamu.</p>

            <button
              type="button"
              onClick={() => {
                setSheet(false);
                detect();
              }}
              className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-4 py-3 text-left text-white"
            >
              <CrosshairIcon className="h-5 w-5 shrink-0" />
              <span className="text-[14px] font-semibold">Deteksi lokasi saya</span>
            </button>

            <ul className="mt-3 flex flex-col gap-2">
              {WAREHOUSES.map((w) => {
                const on = w.id === whId;
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setWhId(w.id);
                        setAuto(false);
                        setDetecting(false);
                        setSheet(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                        on ? "bg-[var(--acc)]/10 ring-1 ring-[var(--acc)]/40" : "bg-[var(--pg)] dark:bg-white/5"
                      }`}
                    >
                      <PinIcon className={`h-5 w-5 shrink-0 ${on ? "text-[var(--acc)]" : "text-ink/40"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold text-ink">{w.name}</span>
                        <span className="block truncate text-[11px] text-ink/50">{w.area}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-ink/45">{w.distance}</span>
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

function PinIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function CrosshairIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}
