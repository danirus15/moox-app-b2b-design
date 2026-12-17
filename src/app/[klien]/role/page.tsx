import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import Link from "@/components/KlienLink";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";
import RoleIcon from "@/components/RoleIcon";
import { ChevronRightIcon } from "@/components/icons";
import { getRoles } from "@/data/roles";
import { getKlien } from "@/lib/klien";

export const metadata: Metadata = { title: "Pilih Role — MOO" };

/** Pilih role user. Hanya ada untuk klien yang punya daftar role (lihat data/roles.ts). */
export default async function RolePage({ params }: PageProps<"/[klien]/role">) {
  const klien = getKlien((await params).klien);
  const roles = klien ? getRoles(klien.client) : [];
  if (roles.length === 0) notFound();

  return (
    <main className={`${mooxPageBg} min-h-full px-5 pb-12 pt-12`}>
      <MooxBackground />
      <BackButton />
      <h1 className="mt-6 text-[28px] font-semibold leading-tight tracking-tight text-ink">Pilih role kamu</h1>
      <p className="mt-1.5 text-[14px] text-ink/60">Dashboard dan asisten AI akan disesuaikan dengan pekerjaan kamu.</p>

      <ul className="mt-6 flex flex-col gap-3">
        {roles.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/role/${r.slug}`}
              className="flex items-center gap-3.5 rounded-[24px] bg-white p-4 shadow-[0_6px_20px_-10px_rgba(28,43,75,0.18)] ring-1 ring-black/[0.04] transition active:scale-[0.99] dark:bg-white/10"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--tint)] text-[var(--acc)]">
                <RoleIcon slug={r.slug} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-tight text-ink">
                  <span className="mr-1.5 text-ink/45">{r.no}</span>
                  {r.name}
                </span>
                <span className="mt-1 block text-[12px] font-semibold text-[var(--acc)]">{r.ai}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-ink/60">{r.desc}</span>
              </span>
              <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink/35" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
