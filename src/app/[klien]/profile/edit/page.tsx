"use client";

import { useState } from "react";
import { useKlienRouter } from "@/lib/client";
import { Lock } from "lucide-react";
import BackButton from "@/components/BackButton";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";
import { formatBirthDate } from "@/data/member";

// Register-style field: big text, transparent, teal underline.
const FIELD =
  "w-full border-b-2 border-[var(--acc)] bg-transparent pb-3 pt-1 text-[22px] font-medium tracking-tight text-ink caret-[var(--acc)] outline-none transition placeholder:text-ink/25 focus:border-[var(--acc)]";

/** 81234567890 → 812-3456-7890 */
function formatPhone(digits: string) {
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join("-");
}

export default function EditProfilePage() {
  const router = useKlienRouter();
  const [form, setForm] = useState({
    name: "Arrad Fajri",
    phone: "81234567890",
    email: "arrad@gmail.com",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function setF(k: keyof typeof form, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: "" }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (form.phone.length < 8) errs.phone = "Invalid phone number";
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    // TODO: simpan profil ke API
    setTimeout(() => router.back(), 900);
  }

  return (
    <main className={`${mooxPageBg} min-h-full pb-16`}>
      <MooxBackground />
      <div className="px-5 pt-12">
        <header className="relative flex items-center justify-center">
          <span className="absolute left-0">
            <BackButton fallback="/profile" />
          </span>
          <h1 className="text-[17px] font-semibold text-ink">Edit Profile</h1>
        </header>

        {/* avatar */}
        <div className="mt-6 flex flex-col items-center">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/img-profile.png"
              alt={form.name}
              className="h-24 w-24 rounded-full object-cover shadow-[0_10px_30px_-12px_rgba(28,43,75,0.45)] ring-4 ring-white dark:ring-white/15"
            />
            <button
              type="button"
              aria-label="Change photo"
              className="absolute -right-0.5 bottom-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[var(--acc)] to-[var(--acc2)] text-white shadow-md ring-4 ring-white dark:ring-[#050d26]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Name</label>
            <input
              className={FIELD}
              value={form.name}
              onChange={(e) => setF("name", e.target.value)}
              placeholder="Full name"
            />
            {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Phone Number</label>
            <div className="flex items-center gap-3 border-b-2 border-[var(--acc)] pb-2 transition focus-within:border-[var(--acc)]">
              <span className="flex h-11 shrink-0 items-center rounded-xl bg-white/70 px-4 text-base font-semibold text-ink dark:bg-chip">
                +62
              </span>
              <input
                className="min-w-0 flex-1 bg-transparent text-[22px] font-medium tracking-tight text-ink caret-[var(--acc)] outline-none placeholder:text-ink/25"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                aria-label="Phone number"
                value={formatPhone(form.phone)}
                onChange={(e) => setF("phone", e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 13))}
                placeholder="812-3456-7890"
              />
            </div>
            {errors.phone && <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Email</label>
            <input
              className={FIELD}
              type="email"
              value={form.email}
              onChange={(e) => setF("email", e.target.value)}
              placeholder="nama@email.com"
            />
            {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
          </div>

          {/* Date of birth: set at registration, members can't change it */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Date of Birth</label>
            <div className="flex items-center justify-between gap-3 border-b-2 border-ink/15 pb-3 pt-1">
              <span className="text-[22px] font-medium tracking-tight text-ink/55">{formatBirthDate()}</span>
              <Lock className="h-5 w-5 shrink-0 text-ink/35" />
            </div>
            <p className="mt-1.5 text-xs text-ink/50">
              Date of birth can&rsquo;t be changed. Contact customer service if it&rsquo;s incorrect.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Saving…" : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
