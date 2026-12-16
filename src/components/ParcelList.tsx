"use client";

import { useEffect, useState } from "react";

/** Contoh data paket ekspedisi (demo). Lokasi = rute antar tempat kurir berada. */
type Status = "transit" | "late" | "delivered";
type Parcel = { id: string; resi: string; receiver: string; addr: string; service: string; weight: string; status: Status; note: string; /** tahap perjalanan paket, persen */ progress: number; /** jarak dari kurir, meter */ dist: number };
type Route = { id: string; name: string; hub: string; distance: string; parcels: Parcel[] };

const ROUTES: Route[] = [
  {
    id: "kemang",
    name: "Rute Kemang",
    hub: "Hub Jakarta Selatan",
    distance: "di dalam rute",
    parcels: [
      { id: "k1", resi: "MX-240817", receiver: "Rina Kartika", addr: "Jl. Kemang Raya", service: "Same Day", weight: "1,2 kg", status: "transit", note: "Batas antar 12.00 WIB", progress: 80, dist: 350 },
      { id: "k2", resi: "MX-240822", receiver: "Dapur Sari", addr: "Jl. Benda", service: "Cold Chain", weight: "4,5 kg", status: "late", note: "Terlambat 25 menit, isi makanan beku", progress: 70, dist: 1200 },
      { id: "k3", resi: "MX-240830", receiver: "Bagus Pratama", addr: "Jl. Ampera Raya", service: "Reguler", weight: "0,8 kg", status: "transit", note: "Batas antar 18.00 WIB", progress: 60, dist: 2100 },
      { id: "k4", resi: "MX-240809", receiver: "Klinik Medika", addr: "Jl. Bangka", service: "Same Day", weight: "2,0 kg", status: "delivered", note: "Diterima resepsionis, 09.14 WIB", progress: 100, dist: 900 },
      { id: "k5", resi: "MX-240836", receiver: "Maya Lestari", addr: "Jl. Cipete Raya", service: "Reguler", weight: "3,1 kg", status: "transit", note: "COD Rp 185.000", progress: 55, dist: 2900 },
      { id: "k6", resi: "MX-240811", receiver: "Toko Harapan", addr: "Jl. Antasari", service: "Kargo", weight: "18 kg", status: "delivered", note: "Diterima pemilik toko, 08.52 WIB", progress: 100, dist: 3400 },
    ],
  },
  {
    id: "bekasi",
    name: "Rute Bekasi Barat",
    hub: "Hub Bekasi",
    distance: "18 km",
    parcels: [
      { id: "b1", resi: "MX-241102", receiver: "Andi Saputra", addr: "Jl. Bulevar Ahmad Yani", service: "Reguler", weight: "1,0 kg", status: "transit", note: "Batas antar 17.00 WIB", progress: 65, dist: 700 },
      { id: "b2", resi: "MX-241108", receiver: "Apotek Sehat", addr: "Jl. KH Noer Ali", service: "Same Day", weight: "0,6 kg", status: "late", note: "Alamat tidak lengkap, hubungi penerima", progress: 50, dist: 1600 },
      { id: "b3", resi: "MX-241095", receiver: "Lina Marlina", addr: "Jl. Harapan Indah Raya", service: "Reguler", weight: "2,4 kg", status: "delivered", note: "Diterima langsung, 09.40 WIB", progress: 100, dist: 2500 },
    ],
  },
  {
    id: "tangerang",
    name: "Rute Serpong",
    hub: "Hub Tangerang",
    distance: "24 km",
    parcels: [
      { id: "t1", resi: "MX-241311", receiver: "Kevin Wijaya", addr: "Jl. Pahlawan Seribu", service: "Same Day", weight: "1,7 kg", status: "transit", note: "Batas antar 13.00 WIB", progress: 75, dist: 500 },
      { id: "t2", resi: "MX-241318", receiver: "Bengkel Jaya", addr: "Jl. Raya Serpong", service: "Kargo", weight: "26 kg", status: "transit", note: "Butuh 2 orang untuk bongkar", progress: 45, dist: 1900 },
      { id: "t3", resi: "MX-241304", receiver: "Sinta Dewi", addr: "Jl. Ciater Raya", service: "Reguler", weight: "0,5 kg", status: "late", note: "Penerima minta jadwal ulang", progress: 60, dist: 3200 },
    ],
  },
];

const TABS: { id: "semua" | Status; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "transit", label: "Dalam Perjalanan" },
  { id: "late", label: "Terlambat" },
  { id: "delivered", label: "Terkirim" },
];

const STATUS: Record<Status, { label: string; cls: string; dot: string; bar: string }> = {
  transit: { label: "Dalam Perjalanan", cls: "bg-[var(--tint)] text-[var(--acc)]", dot: "bg-[var(--acc2)]", bar: "bg-[var(--acc)]" },
  late: { label: "Terlambat", cls: "bg-[#ff4d4f]/12 text-[#e5383b]", dot: "bg-[#e5383b]", bar: "bg-[#e5383b]" },
  delivered: { label: "Terkirim", cls: "bg-[#17c964]/12 text-[#12a150]", dot: "bg-[#17c964]", bar: "bg-[#17c964]" },
};

const shadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)]";

export default function ParcelList({ stickyTop = 0 }: { stickyTop?: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [routeId, setRouteId] = useState("kemang");
  const [detecting, setDetecting] = useState(true);
  const [auto, setAuto] = useState(true);
  const [sheet, setSheet] = useState(false);
  const route = ROUTES.find((a) => a.id === routeId)!;

  // Deteksi rute tempat kurir berada (demo: disimulasikan, hasilnya Kemang)
  const detect = () => {
    setDetecting(true);
    setAuto(true);
    setTimeout(() => {
      setRouteId("kemang");
      setDetecting(false);
    }, 1400);
  };
  useEffect(() => {
    const t = setTimeout(() => setDetecting(false), 1400);
    return () => clearTimeout(t);
  }, []);

  // Paket yang belum terkirim dulu, urut dari yang terdekat dengan kurir
  const done = (p: Parcel) => Number(p.status === "delivered");
  const sorted = [...route.parcels].sort((a, b) => done(a) - done(b) || a.dist - b.dist);
  const nextId = sorted[0] && !done(sorted[0]) ? sorted[0].id : undefined;
  const list = tab === "semua" ? sorted : sorted.filter((m) => m.status === tab);
  const fmtDist = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`);
  const count = (st: Status) => route.parcels.filter((m) => m.status === st).length;

  return (
    <section className="mt-2">
      {/* ringkasan rute */}
      <div className="px-5">
        <div className={`rounded-[28px] bg-white p-5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/45">Paket Hari Ini</p>
              {detecting ? (
                <div className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold text-ink/60">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--acc)]/25 border-t-[var(--acc)]" />
                  Mendeteksi lokasi kamu...
                </div>
              ) : (
                <h2 className="mt-0.5 text-[20px] font-semibold leading-tight text-ink">{route.name}</h2>
              )}
              <p className="mt-1 text-[12px] text-ink/55">
                {detecting ? "Mencari rute terdekat" : `${route.hub}${auto ? ", terdeteksi otomatis" : ", dipilih manual"}`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Atur rute"
              onClick={() => setSheet(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--acc)] transition active:scale-95"
            >
              <PinIcon className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink/45">Terakhir discan 10.31 WIB lewat MOO Axela</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-[var(--pg2)] px-3 py-2.5 dark:bg-white/5">
              <p className="text-[20px] font-bold text-ink">{route.parcels.length}</p>
              <p className="text-[11px] font-medium text-ink/55">Jumlah Paket</p>
            </div>
            <div className="rounded-2xl bg-[var(--tint)] dark:bg-white/5 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[var(--acc)]">{count("transit")}</p>
              <p className="text-[11px] font-medium text-ink/55">Dalam Perjalanan</p>
            </div>
            <div className="rounded-2xl bg-[#ff4d4f]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#e5383b]">{count("late")}</p>
              <p className="text-[11px] font-medium text-ink/55">Terlambat</p>
            </div>
            <div className="rounded-2xl bg-[#17c964]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#12a150]">{count("delivered")}</p>
              <p className="text-[11px] font-medium text-ink/55">Terkirim</p>
            </div>
          </div>
        </div>
      </div>

      {/* filter status, menempel saat digulir */}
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

      {/* daftar paket */}
      <ul className="flex flex-col gap-2.5 px-5 pb-6 pt-1">
        {list.map((m) => {
          const s = STATUS[m.status];
          return (
            <li key={m.id} className={`flex items-center gap-3 rounded-[22px] bg-white p-3.5 ${m.id === nextId ? "ring-2 ring-[var(--acc)]/70" : "ring-1 ring-black/[0.04]"} ${shadow} dark:bg-white/10`}>
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                <ParcelIcon className="h-5 w-5" />
                <span className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full ring-2 ring-white ${s.dot}`} />
              </span>
              <div className="min-w-0 flex-1">
                {m.id === nextId && (
                  <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[var(--acc)] px-2 py-0.5 text-[10px] font-bold text-white">
                    <PinIcon className="h-3 w-3" />
                    Antar berikutnya
                  </span>
                )}
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[14px] font-semibold text-ink">{m.receiver}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${s.cls}`}>{s.label}</span>
                </div>
                <p className="truncate text-[11px] text-ink/45">
                  {fmtDist(m.dist)} · {m.resi} · {m.addr}
                </p>
                <p className="truncate text-[11px] text-ink/55">{m.service} · {m.weight} · {m.note}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${m.progress}%` }} />
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-ink">
                    {m.progress}% <span className="font-medium text-ink/50">perjalanan</span>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <p className="py-10 text-center text-sm text-ink/50">Tidak ada paket dengan status ini.</p>}
      </ul>

      {/* sheet pilih rute */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setSheet(false)}>
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" />
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[402px] rounded-t-[28px] bg-white p-5 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.12)] dark:bg-[#161a22]">
            <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-ink/15" />
            <h3 className="text-[17px] font-semibold text-ink">Rute antar</h3>
            <p className="mt-0.5 text-[12px] text-ink/55">Pilih rute, atau biarkan MOO mendeteksi lokasi kamu.</p>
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
              {ROUTES.map((a) => {
                const on = a.id === routeId;
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setRouteId(a.id);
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
                        <span className="block truncate text-[14px] font-semibold text-ink">{a.name}</span>
                        <span className="block truncate text-[11px] text-ink/50">{a.hub}, {a.parcels.length} paket</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-ink/45">{a.distance}</span>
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

function ParcelIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21 8-9-5-9 5v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5" />
    </svg>
  );
}
