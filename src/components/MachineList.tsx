"use client";

import { useEffect, useState } from "react";

/** Contoh data mesin produksi pabrik BYD (demo). Lokasi = area pabrik tempat pengguna berada. */
type Status = "running" | "idle" | "maintenance";
type Machine = { id: string; name: string; code: string; line: string; status: Status; oee: number; temp: number };
type Area = { id: string; name: string; plant: string; distance: string; machines: Machine[] };

const AREAS: Area[] = [
  {
    id: "stamping",
    name: "Stamping Shop",
    plant: "BYD Subang Plant, Gedung A",
    distance: "di dalam area",
    machines: [
      { id: "st1", name: "Press Line 2500T", code: "ST-01", line: "Line 1", status: "running", oee: 87, temp: 42 },
      { id: "st2", name: "Press Line 1600T", code: "ST-02", line: "Line 2", status: "running", oee: 81, temp: 39 },
      { id: "st3", name: "Blanking Machine", code: "ST-03", line: "Line 3", status: "idle", oee: 64, temp: 31 },
      { id: "st4", name: "Hydraulic Press 800T", code: "ST-04", line: "Line 3", status: "maintenance", oee: 0, temp: 28 },
      { id: "st5", name: "Die Change Cart", code: "ST-05", line: "Area Die", status: "running", oee: 92, temp: 30 },
    ],
  },
  {
    id: "welding",
    name: "Welding Shop",
    plant: "BYD Subang Plant, Gedung B",
    distance: "120 m",
    machines: [
      { id: "wd1", name: "Robot Spot Welding #1", code: "WD-01", line: "Body Line 1", status: "running", oee: 90, temp: 55 },
      { id: "wd2", name: "Robot Spot Welding #2", code: "WD-02", line: "Body Line 1", status: "running", oee: 88, temp: 57 },
      { id: "wd3", name: "Laser Welding Cell", code: "WD-03", line: "Body Line 2", status: "maintenance", oee: 0, temp: 34 },
      { id: "wd4", name: "Sealer Robot", code: "WD-04", line: "Body Line 2", status: "idle", oee: 71, temp: 33 },
    ],
  },
  {
    id: "paint",
    name: "Paint Shop",
    plant: "BYD Subang Plant, Gedung C",
    distance: "260 m",
    machines: [
      { id: "pt1", name: "E-Coat Tank", code: "PT-01", line: "Pre-treatment", status: "running", oee: 85, temp: 32 },
      { id: "pt2", name: "Oven Curing", code: "PT-02", line: "Oven 1", status: "running", oee: 89, temp: 180 },
      { id: "pt3", name: "Robot Cat Topcoat", code: "PT-03", line: "Booth 2", status: "idle", oee: 66, temp: 26 },
    ],
  },
  {
    id: "assembly",
    name: "Assembly Shop",
    plant: "BYD Subang Plant, Gedung D",
    distance: "410 m",
    machines: [
      { id: "as1", name: "Battery Pack Marriage", code: "AS-01", line: "Final Line", status: "running", oee: 83, temp: 29 },
      { id: "as2", name: "Torque Tool Station", code: "AS-02", line: "Trim Line", status: "running", oee: 91, temp: 27 },
      { id: "as3", name: "Wheel Alignment", code: "AS-03", line: "Final Line", status: "maintenance", oee: 0, temp: 25 },
      { id: "as4", name: "End-of-Line Tester", code: "AS-04", line: "Quality Gate", status: "running", oee: 86, temp: 30 },
    ],
  },
];

const TABS: { id: "semua" | Status; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "running", label: "Berjalan" },
  { id: "idle", label: "Idle" },
  { id: "maintenance", label: "Perawatan" },
];

const STATUS: Record<Status, { label: string; cls: string; dot: string; bar: string }> = {
  running: { label: "Berjalan", cls: "bg-[#17c964]/12 text-[#12a150]", dot: "bg-[#17c964]", bar: "bg-[var(--acc)]" },
  idle: { label: "Idle", cls: "bg-[#f5a524]/15 text-[#c27c0e]", dot: "bg-[#f5a524]", bar: "bg-[#f5a524]" },
  maintenance: { label: "Perawatan", cls: "bg-[#ff4d4f]/12 text-[#e5383b]", dot: "bg-[#e5383b]", bar: "bg-[#e5383b]" },
};

const shadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)]";

export default function MachineList({ stickyTop = 0 }: { stickyTop?: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [areaId, setAreaId] = useState("stamping");
  const [detecting, setDetecting] = useState(true);
  const [auto, setAuto] = useState(true);
  const [sheet, setSheet] = useState(false);
  const area = AREAS.find((a) => a.id === areaId)!;

  // Deteksi area pabrik tempat pengguna berada (demo: disimulasikan, hasilnya Stamping Shop)
  const detect = () => {
    setDetecting(true);
    setAuto(true);
    setTimeout(() => {
      setAreaId("stamping");
      setDetecting(false);
    }, 1400);
  };
  useEffect(() => {
    const t = setTimeout(() => setDetecting(false), 1400);
    return () => clearTimeout(t);
  }, []);

  const list = tab === "semua" ? area.machines : area.machines.filter((m) => m.status === tab);
  const running = area.machines.filter((m) => m.status === "running").length;
  const maint = area.machines.filter((m) => m.status === "maintenance").length;

  return (
    <section className="mt-2">
      {/* ringkasan area */}
      <div className="px-5">
        <div className={`rounded-[28px] bg-white p-5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/45">Mesin Produksi</p>
              {detecting ? (
                <div className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold text-ink/60">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--acc)]/25 border-t-[var(--acc)]" />
                  Mendeteksi lokasi kamu...
                </div>
              ) : (
                <h2 className="mt-0.5 text-[20px] font-semibold leading-tight text-ink">{area.name}</h2>
              )}
              <p className="mt-1 text-[12px] text-ink/55">
                {detecting ? "Mencari area pabrik terdekat" : `${area.plant}${auto ? ", terdeteksi otomatis" : ", dipilih manual"}`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Atur lokasi area"
              onClick={() => setSheet(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--acc)] transition active:scale-95"
            >
              <PinIcon className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink/45">Terakhir dicek 08.40 WIB lewat MOO Axela</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[var(--pg2)] px-3 py-2.5 dark:bg-white/5">
              <p className="text-[20px] font-bold text-ink">{area.machines.length}</p>
              <p className="text-[11px] font-medium text-ink/55">Mesin</p>
            </div>
            <div className="rounded-2xl bg-[#17c964]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#12a150]">{running}</p>
              <p className="text-[11px] font-medium text-ink/55">Berjalan</p>
            </div>
            <div className="rounded-2xl bg-[#ff4d4f]/10 px-3 py-2.5">
              <p className="text-[20px] font-bold text-[#e5383b]">{maint}</p>
              <p className="text-[11px] font-medium text-ink/55">Perawatan</p>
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
            <li key={m.id} className={`flex items-center gap-3 rounded-[22px] bg-white p-3.5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                <GearIcon className="h-5 w-5" />
                <span className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full ring-2 ring-white ${s.dot}`} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[14px] font-semibold text-ink">{m.name}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${s.cls}`}>{s.label}</span>
                </div>
                <p className="text-[11px] text-ink/45">
                  {m.code} · {m.line} · {m.temp}°C
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${m.oee}%` }} />
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-ink">
                    {m.oee}% <span className="font-medium text-ink/50">OEE</span>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <p className="py-10 text-center text-sm text-ink/50">Tidak ada mesin dengan status ini.</p>}
      </ul>

      {/* sheet atur lokasi area */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setSheet(false)}>
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" />
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[402px] rounded-t-[28px] bg-white p-5 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.12)] dark:bg-[#161a22]">
            <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-ink/15" />
            <h3 className="text-[17px] font-semibold text-ink">Lokasi area pabrik</h3>
            <p className="mt-0.5 text-[12px] text-ink/55">Pilih area, atau biarkan MOO mendeteksi lokasi kamu.</p>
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
                        <span className="block truncate text-[11px] text-ink/50">{a.plant}</span>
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

function GearIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  );
}
