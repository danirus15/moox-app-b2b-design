"use client";

import { useEffect, useState } from "react";

/** Contoh data BTS / site menara Protelindo (demo). Lokasi = cluster tempat pengguna berada. */
type Status = "active" | "attention" | "repair";
type Site = { id: string; name: string; code: string; addr: string; status: Status; uptime: number; height: number; tenants: number; note: string; /** jarak dari pengguna, meter */ dist: number };
type Area = { id: string; name: string; region: string; distance: string; sites: Site[] };

const AREAS: Area[] = [
  {
    id: "jaksel",
    name: "Cluster Jakarta Selatan",
    region: "Region Jabodetabek",
    distance: "di dalam area",
    sites: [
      { id: "j1", name: "BTS Kebayoran Baru", code: "JKS-0142", addr: "Jl. Senopati", status: "active", uptime: 99, height: 42, tenants: 3, note: "Inspeksi 2 Des", dist: 350 },
      { id: "j2", name: "BTS Pancoran", code: "JKS-0157", addr: "Jl. Gatot Subroto", status: "attention", uptime: 94, height: 52, tenants: 4, note: "Baut flange kendor", dist: 1200 },
      { id: "j3", name: "BTS Tebet Timur", code: "JKS-0163", addr: "Jl. Tebet Raya", status: "active", uptime: 100, height: 32, tenants: 2, note: "Inspeksi 28 Nov", dist: 2400 },
      { id: "j4", name: "BTS Mampang", code: "JKS-0171", addr: "Jl. Mampang Prapatan", status: "repair", uptime: 71, height: 45, tenants: 3, note: "Grounding rusak", dist: 800 },
      { id: "j5", name: "BTS Cilandak", code: "JKS-0188", addr: "Jl. TB Simatupang", status: "active", uptime: 99, height: 52, tenants: 5, note: "Inspeksi 5 Des", dist: 3100 },
      { id: "j6", name: "BTS Pasar Minggu", code: "JKS-0194", addr: "Jl. Raya Ragunan", status: "attention", uptime: 92, height: 40, tenants: 2, note: "Korosi ringan di leg", dist: 1900 },
    ],
  },
  {
    id: "bekasi",
    name: "Cluster Bekasi",
    region: "Region Jabodetabek",
    distance: "18 km",
    sites: [
      { id: "b1", name: "BTS Summarecon Bekasi", code: "BKS-0211", addr: "Jl. Bulevar Ahmad Yani", status: "active", uptime: 100, height: 42, tenants: 4, note: "Inspeksi 1 Des", dist: 900 },
      { id: "b2", name: "BTS Jatiasih", code: "BKS-0226", addr: "Jl. Raya Jatiasih", status: "repair", uptime: 64, height: 52, tenants: 3, note: "Lampu obstruksi mati", dist: 2300 },
      { id: "b3", name: "BTS Harapan Indah", code: "BKS-0239", addr: "Jl. Harapan Indah Raya", status: "active", uptime: 98, height: 32, tenants: 2, note: "Inspeksi 30 Nov", dist: 1500 },
      { id: "b4", name: "BTS Cibitung", code: "BKS-0247", addr: "Jl. Raya Teuku Umar", status: "attention", uptime: 93, height: 45, tenants: 3, note: "Pagar site rusak", dist: 4100 },
    ],
  },
  {
    id: "bogor",
    name: "Cluster Bogor",
    region: "Region Jabodetabek",
    distance: "47 km",
    sites: [
      { id: "g1", name: "BTS Sentul City", code: "BGR-0305", addr: "Jl. MH Thamrin Sentul", status: "active", uptime: 99, height: 52, tenants: 4, note: "Inspeksi 3 Des", dist: 600 },
      { id: "g2", name: "BTS Cibinong", code: "BGR-0318", addr: "Jl. Raya Mayor Oking", status: "active", uptime: 97, height: 42, tenants: 3, note: "Inspeksi 29 Nov", dist: 2800 },
      { id: "g3", name: "BTS Puncak", code: "BGR-0326", addr: "Jl. Raya Puncak", status: "repair", uptime: 58, height: 72, tenants: 2, note: "Feeder putus kena angin", dist: 5200 },
      { id: "g4", name: "BTS Dramaga", code: "BGR-0331", addr: "Jl. Raya Dramaga", status: "attention", uptime: 91, height: 40, tenants: 2, note: "Rumput site tinggi", dist: 1700 },
    ],
  },
];

const TABS: { id: "semua" | Status; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "active", label: "Aktif" },
  { id: "attention", label: "Need Attention" },
  { id: "repair", label: "Need Repair" },
];

const STATUS: Record<Status, { label: string; cls: string; dot: string; bar: string }> = {
  active: { label: "Aktif", cls: "bg-[#17c964]/12 text-[#12a150]", dot: "bg-[#17c964]", bar: "bg-[var(--acc)]" },
  attention: { label: "Need Attention", cls: "bg-[#f5a524]/15 text-[#c27c0e]", dot: "bg-[#f5a524]", bar: "bg-[#f5a524]" },
  repair: { label: "Need Repair", cls: "bg-[#ff4d4f]/12 text-[#e5383b]", dot: "bg-[#e5383b]", bar: "bg-[#e5383b]" },
};

const shadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)]";

export default function TowerList({ stickyTop = 0 }: { stickyTop?: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [areaId, setAreaId] = useState("jaksel");
  const [detecting, setDetecting] = useState(true);
  const [auto, setAuto] = useState(true);
  const [sheet, setSheet] = useState(false);
  const area = AREAS.find((a) => a.id === areaId)!;

  // Deteksi cluster tempat pengguna berada (demo: disimulasikan, hasilnya Jakarta Selatan)
  const detect = () => {
    setDetecting(true);
    setAuto(true);
    setTimeout(() => {
      setAreaId("jaksel");
      setDetecting(false);
    }, 1400);
  };
  useEffect(() => {
    const t = setTimeout(() => setDetecting(false), 1400);
    return () => clearTimeout(t);
  }, []);

  // Urut dari BTS terdekat dengan pengguna
  const sorted = [...area.sites].sort((a, b) => a.dist - b.dist);
  const nearestId = sorted[0]?.id;
  const list = tab === "semua" ? sorted : sorted.filter((m) => m.status === tab);
  const fmtDist = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`);
  const count = (st: Status) => area.sites.filter((m) => m.status === st).length;

  return (
    <section className="mt-2">
      {/* ringkasan area */}
      <div className="px-5">
        <div className={`rounded-[28px] bg-white p-5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/45">Site BTS</p>
              {detecting ? (
                <div className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold text-ink/60">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--acc)]/25 border-t-[var(--acc)]" />
                  Mendeteksi lokasi kamu...
                </div>
              ) : (
                <h2 className="mt-0.5 text-[20px] font-semibold leading-tight text-ink">{area.name}</h2>
              )}
              <p className="mt-1 text-[12px] text-ink/55">
                {detecting ? "Mencari cluster terdekat" : `${area.region}${auto ? ", terdeteksi otomatis" : ", dipilih manual"}`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Atur lokasi cluster"
              onClick={() => setSheet(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--acc)] transition active:scale-95"
            >
              <PinIcon className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink/45">Terakhir diinspeksi 08.40 WIB lewat MOO Axela</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-[var(--pg2)] px-3 py-2.5 dark:bg-white/5">
              <p className="text-[20px] font-bold text-ink">{area.sites.length}</p>
              <p className="text-[11px] font-medium text-ink/55">Jumlah BTS</p>
            </div>
            <div className="rounded-2xl bg-[#17c964]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#12a150]">{count("active")}</p>
              <p className="text-[11px] font-medium text-ink/55">BTS Aktif</p>
            </div>
            <div className="rounded-2xl bg-[#f5a524]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#c27c0e]">{count("attention")}</p>
              <p className="text-[11px] font-medium text-ink/55">Need Attention</p>
            </div>
            <div className="rounded-2xl bg-[#ff4d4f]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#e5383b]">{count("repair")}</p>
              <p className="text-[11px] font-medium text-ink/55">Need Repair</p>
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

      {/* daftar mesin */}
      <ul className="flex flex-col gap-2.5 px-5 pb-6 pt-1">
        {list.map((m) => {
          const s = STATUS[m.status];
          return (
            <li key={m.id} className={`flex items-center gap-3 rounded-[22px] bg-white p-3.5 ${m.id === nearestId ? "ring-2 ring-[var(--acc)]/70" : "ring-1 ring-black/[0.04]"} ${shadow} dark:bg-white/10`}>
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                <TowerIcon className="h-5 w-5" />
                <span className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full ring-2 ring-white ${s.dot}`} />
              </span>
              <div className="min-w-0 flex-1">
                {m.id === nearestId && (
                  <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[var(--acc)] px-2 py-0.5 text-[10px] font-bold text-white">
                    <PinIcon className="h-3 w-3" />
                    BTS terdekat
                  </span>
                )}
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[14px] font-semibold text-ink">{m.name}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${s.cls}`}>{s.label}</span>
                </div>
                <p className="truncate text-[11px] text-ink/45">
                  {fmtDist(m.dist)} · {m.code} · {m.addr} · {m.height} m · {m.tenants} tenant
                </p>
                <p className="truncate text-[11px] text-ink/55">{m.note}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${m.uptime}%` }} />
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-ink">
                    {m.uptime}% <span className="font-medium text-ink/50">uptime</span>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <p className="py-10 text-center text-sm text-ink/50">Tidak ada BTS dengan status ini.</p>}
      </ul>

      {/* sheet atur lokasi area */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setSheet(false)}>
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" />
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[402px] rounded-t-[28px] bg-white p-5 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.12)] dark:bg-[#161a22]">
            <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-ink/15" />
            <h3 className="text-[17px] font-semibold text-ink">Lokasi cluster</h3>
            <p className="mt-0.5 text-[12px] text-ink/55">Pilih cluster, atau biarkan MOO mendeteksi lokasi kamu.</p>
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
              {AREAS.map((a) => {
                const on = a.id === areaId;
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setAreaId(a.id);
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
                        <span className="block truncate text-[11px] text-ink/50">{a.region}, {a.sites.length} BTS</span>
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

function TowerIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 9 8 22M12 9l4 13M9.2 17h5.6M10.3 13.5h3.4" />
      <circle cx="12" cy="7" r="1.6" />
      <path d="M8.5 3.5a5 5 0 0 0 0 7M15.5 3.5a5 5 0 0 1 0 7" />
    </svg>
  );
}
