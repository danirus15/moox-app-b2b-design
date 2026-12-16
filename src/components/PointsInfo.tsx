"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";
import { EARN_RATE, TIERS, type Tier } from "@/data/loyalty";

const fmt = (n: number) => n.toLocaleString("id-ID");

function Item({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-[#2a78d8]/20 py-4 first:border-t-0 first:pt-0 dark:border-[#01D3E6]/20">
      <h3 className="text-[15px] font-bold text-[#1A1D50] dark:text-ink">{title}</h3>
      <div className="mt-1.5 space-y-1.5 text-sm leading-relaxed text-ink/70">{children}</div>
    </div>
  );
}

/** (i) button + bottom sheet explaining how MOO Points work. */
export default function PointsInfo({ tier }: { tier: Tier }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="How MOO Points work"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink/45 transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
      >
        <Info className="h-4 w-4" />
      </button>

      {/* portal: the card uses backdrop-blur, which would trap a fixed sheet inside it */}
      {open &&
        createPortal(
        <div className="fixed inset-0 z-50 mx-auto flex max-w-[402px] items-end p-2">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="points-info-title"
            className="animate-sheet-up relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-[2.5rem] bg-card shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 px-6 pb-3 pt-6">
              <div>
                <h2 id="points-info-title" className="text-xl font-semibold text-ink">
                  How MOO Points work
                </h2>
                <p className="mt-0.5 text-sm text-ink/50">Ketentuan poin dan level member</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="no-scrollbar overflow-y-auto px-6 pb-8 pt-2">
              <Item title="Konversi">
                <p>
                  <span className="font-semibold text-ink">1 poin = Rp 1.</span> Saldo poin langsung
                  terbaca sebagai nilai potongan.
                </p>
              </Item>

              <Item title="Earn rate">
                <p>Sesuai tier, dihitung dari nilai belanja setelah diskon, sebelum pajak.</p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {TIERS.map((t) => (
                    <div
                      key={t.tier}
                      className={`rounded-2xl border px-2 py-2.5 text-center ${
                        t.tier === tier
                          ? "border-[#2a78d8] bg-[#e7f3fc] dark:border-[#01D3E6] dark:bg-white/5"
                          : "border-black/10 dark:border-white/10"
                      }`}
                    >
                      <p className="text-lg font-bold text-[#1A1D50] dark:text-ink">{EARN_RATE[t.tier]}%</p>
                      <p className="text-xs font-semibold text-ink/60">{t.tier}</p>
                      {t.tier === tier && <p className="mt-0.5 text-[10px] font-bold uppercase text-[#1b6fd6] dark:text-[#01D3E6]">Your tier</p>}
                    </div>
                  ))}
                </div>
                <p>Poin mulai terkumpul setelah login pertama di aplikasi MOO.</p>
              </Item>

              <Item title="Masa berlaku">
                <p>
                  12 bulan sejak tanggal poin didapat (rolling), bukan akhir tahun kalender. Pengingat
                  dikirim H-30 dan H-7 sebelum poin kedaluwarsa.
                </p>
              </Item>

              <Item title="Penukaran">
                <p>
                  Minimum kelipatan {fmt(5000)} poin per transaksi, dipakai sebagai potongan pada
                  pembelian berikutnya.
                </p>
              </Item>

              <Item title="Retur">
                <p>
                  Jika barang yang menghasilkan poin diretur, poinnya ditarik kembali. Jika poin
                  tersebut sudah dipakai, saldo bisa minus dan akan dikompensasi dari poin berikutnya.
                </p>
              </Item>

              <Item title="Cara lain dapat poin">
                <ul className="space-y-1.5">
                  <li className="flex justify-between gap-3">
                    <span>Eye check-in tahunan (1x setahun)</span>
                    <span className="shrink-0 font-semibold text-ink">{fmt(25000)}</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Referral, tiap teman yang menyelesaikan transaksi pertama</span>
                    <span className="shrink-0 font-semibold text-ink">{fmt(10000)}–{fmt(15000)}</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Story Challenge (1x setahun)</span>
                    <span className="shrink-0 font-semibold text-ink">{fmt(15000)}</span>
                  </li>
                </ul>
              </Item>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
