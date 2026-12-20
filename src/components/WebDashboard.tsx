"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import ClientLogo from "@/components/ClientLogo";
import Link from "@/components/KlienLink";
import { useClient } from "@/lib/client";
import { getPortal, portalHref, type Approval, type ApprovalStatus, type Cell, type Column, type FeedItem, type Tone } from "@/data/portal";

const TONE: Record<Tone, string> = {
  ok: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  warn: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  bad: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300",
  info: "bg-[var(--tint)] text-[var(--acc)] dark:bg-white/10 dark:text-white",
};
const KPI_TONE: Partial<Record<Tone, string>> = { warn: "text-amber-600 dark:text-amber-300", bad: "text-red-600 dark:text-red-300" };
const STATUS_TONE: Record<ApprovalStatus, Tone> = { Menunggu: "warn", Disetujui: "ok", Ditolak: "bad" };

const card = "rounded-2xl bg-card shadow-[0_1px_2px_rgba(16,24,48,0.05),0_1px_3px_rgba(16,24,48,0.06)] dark:shadow-none dark:ring-1 dark:ring-line";
const label = "text-xs font-semibold text-ink/50";

function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

function Photo({ name, big = false }: { name: string; big?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/img/ai/${name}.jpg`}
      alt="Foto dari kacamata"
      loading="lazy"
      className={`${big ? "h-40 w-full" : "h-14 w-14"} shrink-0 rounded-xl bg-line object-cover`}
    />
  );
}

function CellView({ cell }: { cell: Cell }) {
  if (typeof cell === "string") return <span className="whitespace-nowrap">{cell}</span>;
  if ("badge" in cell) return <Badge tone={cell.tone}>{cell.badge}</Badge>;
  if ("photo" in cell)
    return (
      <div className="flex flex-col items-start gap-1">
        <Photo name={cell.photo} />
        {cell.sub && <span className="text-[11px] text-ink/50">{cell.sub}</span>}
      </div>
    );
  return (
    <>
      <div className="font-medium">{cell.t}</div>
      {cell.sub && <div className="text-xs text-ink/50">{cell.sub}</div>}
      {cell.warn && <div className="text-xs text-amber-600 dark:text-amber-300">{cell.warn}</div>}
    </>
  );
}

function Table({ caption, columns, rows }: { caption: string; columns: Column[]; rows: Cell[][] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-ink/55">{caption}</p>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="bg-black/[0.02] dark:bg-white/[0.03]">
              {columns.map((c) => (
                <th key={c.label} className={`whitespace-nowrap px-3 py-3 text-xs font-semibold text-ink/50 ${c.right ? "text-right" : "text-left"}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-line align-top">
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-3 py-3 ${columns[j]?.right ? "whitespace-nowrap text-right tabular-nums" : ""} ${
                      columns[j]?.mono ? "whitespace-nowrap tabular-nums text-ink/70" : ""
                    }`}
                  >
                    <CellView cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FeedCard({ f }: { f: FeedItem }) {
  return (
    <article className="flex flex-col gap-2 rounded-2xl bg-page p-3">
      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
        <span className="rounded-full bg-[var(--tint)] px-2 py-0.5 font-semibold text-[var(--acc)] dark:bg-white/10 dark:text-white">{f.role}</span>
        <span className="tabular-nums text-ink/50">{f.time} WIB</span>
        <span className="ml-auto tabular-nums text-emerald-600 dark:text-emerald-300">{f.sec.toFixed(1).replace(".", ",")} dtk</span>
      </div>
      <Photo name={f.photo} big />
      <p className="text-sm italic text-ink/70">&ldquo;{f.q}&rdquo;</p>
      <p className="text-sm">{f.a}</p>
      {f.actions.length > 0 && (
        <ul className="flex flex-col gap-0.5 border-t border-line pt-2 text-[12.5px] text-emerald-700 dark:text-emerald-300">
          {f.actions.map((a) => (
            <li key={a} className="flex gap-1.5">
              <span aria-hidden="true">✓</span>
              {a}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function ApprovalCard({ a, decide }: { a: Approval; decide: (id: string, status: ApprovalStatus) => void }) {
  return (
    <div className={`${card} flex flex-col gap-2 p-5`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs tabular-nums text-ink/55">
          {a.id} · {a.ref}
        </span>
        <Badge tone={STATUS_TONE[a.status]}>{a.status}</Badge>
      </div>
      <p className="text-base font-semibold leading-snug">{a.title}</p>
      {a.value && <p className="text-sm tabular-nums text-ink/70">{a.value}</p>}
      <p className="text-[13px] text-ink/60">Alasan butuh persetujuan: {a.reason}</p>
      <div className="mt-1 flex flex-col gap-1 border-t border-line pt-3">
        <p className={label}>Jejak audit</p>
        <p className="text-xs tabular-nums text-ink/60">
          {a.at} diminta oleh {a.requestedBy} (via kacamata)
        </p>
        {a.decision && (
          <p className="text-xs tabular-nums text-ink/60">
            {a.decision.at} {a.status.toLowerCase()} oleh {a.decision.by}
          </p>
        )}
      </div>
      {a.status === "Menunggu" && (
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => decide(a.id, "Disetujui")}
            className="rounded-full bg-[var(--acc)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Setujui
          </button>
          <button
            type="button"
            onClick={() => decide(a.id, "Ditolak")}
            className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-400/40 dark:text-red-300 dark:hover:bg-red-500/10"
          >
            Tolak
          </button>
        </div>
      )}
    </div>
  );
}

const now = () => new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).replace(":", ".");

/** Dashboard web (portal operasional) untuk klien yang sedang dibuka. Tab dipilih lewat ?tab=. */
export default function WebDashboard() {
  const portal = getPortal(useClient());
  const tabId = useSearchParams().get("tab") ?? "ringkasan";
  const [approvals, setApprovals] = useState(portal?.approvals ?? []);

  if (!portal) return <main className="p-10 text-center text-sm text-ink/60">Dashboard web belum tersedia untuk klien ini.</main>;

  const tab = portal.tabs.find((t) => t.id === tabId) ?? portal.tabs[0];
  const waiting = approvals.filter((a) => a.status === "Menunggu");
  const avgSec = portal.feed.reduce((s, f) => s + f.sec, 0) / portal.feed.length;

  const decide = (id: string, status: ApprovalStatus) =>
    setApprovals((list) => list.map((a) => (a.id === id ? { ...a, status, decision: { by: "Anda (Supervisor)", at: now() } } : a)));

  return (
    <main className="flex min-h-screen flex-col gap-4 bg-page p-3 text-ink sm:p-5 lg:p-6">
      <header className={`${card} flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4`}>
        <ClientLogo />
        <div className="min-w-[200px] flex-1 border-l border-line pl-5">
          <h1 className="text-lg font-semibold leading-tight sm:text-xl">{portal.title}</h1>
          <p className="text-[12.5px] text-ink/60">{portal.place} · data demo, ilustrasi integrasi</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
            Live
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-moox-color.svg" alt="MOOX" className="h-5 w-auto dark:brightness-0 dark:invert" />
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(300px,360px)_1fr]">
        <aside className={`${card} order-2 flex flex-col gap-3 p-4 lg:order-1 lg:sticky lg:top-6 lg:max-h-[calc(100vh-150px)] lg:self-start lg:overflow-y-auto`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Dari kacamata</p>
            <span className="text-xs text-ink/50">{portal.feed.length} aktivitas</span>
          </div>
          {portal.feed.map((f) => (
            <FeedCard key={f.id} f={f} />
          ))}
        </aside>

        <section className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          <nav aria-label="Tab dashboard" className="flex flex-wrap gap-1 self-start rounded-full bg-black/[0.05] p-1 dark:bg-white/10">
            {portal.tabs.map((t) => (
              <Link
                key={t.id}
                href={portalHref(t.id)}
                aria-current={t.id === tab.id ? "page" : undefined}
                className={`inline-flex items-center rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                  t.id === tab.id ? "bg-[var(--acc)] text-white" : "text-ink/70 hover:text-ink"
                }`}
              >
                {t.label}
                {t.kind === "approvals" && waiting.length > 0 && (
                  <span className="ml-2 rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-white">{waiting.length}</span>
                )}
              </Link>
            ))}
          </nav>

          {tab.kind === "summary" && (
            <>
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
                {portal.kpis.map((k) => (
                  <div key={k.label} className={`${card} p-4`}>
                    <p className={label}>{k.label}</p>
                    <p className={`mt-1 text-3xl font-bold tabular-nums tracking-tight ${k.tone ? KPI_TONE[k.tone] ?? "" : ""}`}>{k.value}</p>
                  </div>
                ))}
                <div className="col-span-2 rounded-2xl bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] p-4 text-white xl:col-span-1">
                  <p className="text-xs font-semibold text-white/80">Rata-rata waktu AI</p>
                  <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight">{avgSec.toFixed(1).replace(".", ",")} dtk</p>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className={`${card} p-5`}>
                  <div className="flex items-center justify-between">
                    <p className={label}>Persetujuan menunggu</p>
                    <Link href={portalHref("persetujuan")} className="text-xs font-semibold text-[var(--acc)] dark:text-white">
                      Lihat semua
                    </Link>
                  </div>
                  {waiting.length === 0 ? (
                    <p className="pt-3 text-sm text-ink/60">Tidak ada.</p>
                  ) : (
                    waiting.map((a) => (
                      <div key={a.id} className="flex justify-between gap-3 border-b border-line py-2.5 text-sm last:border-0">
                        <span>{a.title}</span>
                        <span className="shrink-0 tabular-nums text-ink/60">{a.value ?? a.ref}</span>
                      </div>
                    ))
                  )}
                </div>
                <div className={`${card} p-5`}>
                  <p className={label}>{portal.todo.title}</p>
                  {portal.todo.rows.map(([name, note]) => (
                    <div key={name} className="flex justify-between gap-3 border-b border-line py-2.5 text-sm last:border-0">
                      <span>{name}</span>
                      <span className="shrink-0 text-right text-ink/60">{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab.kind === "table" && <Table caption={tab.caption} columns={tab.columns} rows={tab.rows} />}

          {tab.kind === "approvals" && (
            <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
              {approvals.map((a) => (
                <ApprovalCard key={a.id} a={a} decide={decide} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
