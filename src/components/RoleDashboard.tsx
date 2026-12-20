"use client";

import { useState } from "react";
import { Glasses, LayoutGrid } from "lucide-react";
import Link from "@/components/KlienLink";
import { ChevronRightIcon } from "@/components/icons";
import RoleIcon from "@/components/RoleIcon";
import type { Role, RoleBoard, Tone } from "@/data/roles";

const shadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)]";

const TONE: Record<Tone, { chip: string; tile: string; text: string; dot: string }> = {
  acc: { chip: "bg-[var(--tint)] text-[var(--acc)]", tile: "bg-[var(--tint)] dark:bg-white/5", text: "text-[var(--acc)]", dot: "bg-[var(--acc2)]" },
  ok: { chip: "bg-[#17c964]/12 text-[#12a150]", tile: "bg-[#17c964]/10", text: "text-[#12a150]", dot: "bg-[#17c964]" },
  warn: { chip: "bg-[#f5a524]/15 text-[#c27c0e]", tile: "bg-[#f5a524]/10", text: "text-[#c27c0e]", dot: "bg-[#f5a524]" },
  bad: { chip: "bg-[#ff4d4f]/12 text-[#e5383b]", tile: "bg-[#ff4d4f]/10", text: "text-[#e5383b]", dot: "bg-[#e5383b]" },
};

/** Kartu role di atas dashboard: siapa penggunanya, asisten AI-nya, dan tombol ganti role. */
export function RoleCard({ role }: { role: Role }) {
  return (
    <div className="px-5 pt-2">
      <div className={`rounded-[28px] bg-[var(--acc)] p-4 text-white ${shadow}`}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <RoleIcon slug={role.slug} className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-white/80">Role {role.no}</p>
            <h1 className="text-[17px] font-semibold leading-tight">{role.name}</h1>
          </div>
          <Link href="/role" className="shrink-0 rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-semibold transition hover:bg-white/25 active:scale-95">
            Ganti role
          </Link>
        </div>
        <Link href={`/role/${role.slug}/ai`} className="mt-3 flex items-center gap-3 rounded-2xl bg-white/12 p-2.5 transition hover:bg-white/20 active:scale-[0.99]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/icon-ai.webp" alt="" className="h-9 w-9 shrink-0" />
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold">{role.ai}</span>
            <span className="block text-[12px] leading-snug text-white/85">{role.desc}</span>
          </span>
        </Link>
        <Link
          href={`/preview?role=${role.slug}`}
          className="mt-2 flex items-center gap-2.5 rounded-2xl bg-white/12 px-2.5 py-2.5 transition hover:bg-white/20 active:scale-[0.99]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <LayoutGrid className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1 text-[13px] font-semibold">Preview semua halaman</span>
          <ChevronRightIcon className="h-5 w-5 shrink-0 text-white/70" />
        </Link>
      </div>

      {/* skenario AI lewat kacamata */}
      <ul className="mt-2.5 flex flex-col gap-2">
        {role.features.map((f) => (
          <li key={f.slug}>
            <Link
              href={`/role/${role.slug}/${f.slug}`}
              className={`flex items-center gap-3 rounded-[22px] bg-white p-3 ring-1 ring-black/[0.04] transition active:scale-[0.99] ${shadow} dark:bg-white/10`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                <Glasses className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-ink">{f.name}</span>
                <span className="block truncate text-[12px] text-ink/60">{f.say}</span>
              </span>
              <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink/35" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ringkasan dan daftar tugas sesuai role. */
export function RoleTasks({ board, slug, stickyTop = 0 }: { board: RoleBoard; slug: string; stickyTop?: number }) {
  const [tab, setTab] = useState("semua");
  const status = Object.fromEntries(board.statuses.map((s) => [s.id, s]));
  const list = tab === "semua" ? board.tasks : board.tasks.filter((t) => t.status === tab);

  return (
    <section className="mt-3">
      <div className="px-5">
        <div className={`rounded-[28px] bg-white p-5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
          <p className="text-[11px] font-bold uppercase tracking-wide text-ink/45">{board.eyebrow}</p>
          <h2 className="mt-0.5 text-[20px] font-semibold leading-tight text-ink">{board.place}</h2>
          <p className="mt-1 text-[12px] text-ink/55">{board.sub}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-[var(--pg2)] px-3 py-2.5 dark:bg-white/5">
              <p className="text-[20px] font-bold text-ink">{board.tasks.length}</p>
              <p className="text-[11px] font-medium text-ink/55">{board.total}</p>
            </div>
            {board.statuses.map((s) => (
              <div key={s.id} className={`rounded-2xl px-3 py-2.5 ${TONE[s.tone].tile}`}>
                <p className={`text-[20px] font-bold ${TONE[s.tone].text}`}>{board.tasks.filter((t) => t.status === s.id).length}</p>
                <p className="text-[11px] font-medium text-ink/55">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* filter status, menempel saat digulir */}
      <div className="sticky z-20 bg-[var(--pg)]/80 px-5 py-3 backdrop-blur-xl dark:bg-[#050d26]/60" style={{ top: stickyTop }}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {[{ id: "semua", label: "Semua" }, ...board.statuses].map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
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

      <ul className="flex flex-col gap-2.5 px-5 pb-6 pt-1">
        {list.map((t) => {
          const s = status[t.status];
          return (
            <li key={t.id} className={`flex items-center gap-3 rounded-[22px] bg-white p-3.5 ring-1 ring-black/[0.04] ${shadow} dark:bg-white/10`}>
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                <RoleIcon slug={slug} className="h-5 w-5" />
                <span className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full ring-2 ring-white ${TONE[s.tone].dot}`} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[14px] font-semibold text-ink">{t.title}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${TONE[s.tone].chip}`}>{s.label}</span>
                </div>
                <p className="truncate text-[11px] text-ink/45">{t.meta}</p>
                <p className="truncate text-[11px] text-ink/55">{t.note}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
