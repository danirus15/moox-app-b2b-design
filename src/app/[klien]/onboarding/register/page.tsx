"use client";

import { useState } from "react";
import Link from "@/components/KlienLink";
import { useKlienRouter } from "@/lib/client";
import { DarkFormHeader, DarkScreen, darkField as field, darkLabel as label, darkPrimaryBtn } from "@/components/AuthDark";
import LegalSheet, { type LegalDoc } from "@/components/LegalSheet";

/** 81234567890 → 812-3456-7890 */
function formatPhone(digits: string) {
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join("-");
}

/* ── Account form ── */
type Form = { name: string; phone: string; email: string; birthDate: string };

function FormStep({
  form,
  setF,
  errors,
  loading,
  onSubmit,
  onBack,
}: {
  form: Form;
  setF: (k: keyof Form, v: string) => void;
  errors: Record<string, string>;
  loading: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [legal, setLegal] = useState<LegalDoc | null>(null);

  return (
    <DarkScreen className="pt-12">
      <DarkFormHeader
        onBack={onBack}
        title={<>Create your<br />account</>}
        subtitle="Tell us a bit about yourself"
      />

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-1 flex-col">
        <div className="space-y-6">
          {/* Name */}
          <label className="block">
            <span className={label}>Full name</span>
            <input
              className={field}
              autoComplete="name"
              value={form.name}
              onChange={(e) => setF("name", e.target.value)}
              placeholder="Your name"
              autoFocus
            />
            {errors.name && <p className="mt-2 text-sm text-red-400">{errors.name}</p>}
          </label>

          {/* Phone */}
          <label className="block">
            <span className={label}>Phone number</span>
            <div className="flex items-center gap-3 border-b border-ink/15 pb-2 pt-2 transition focus-within:border-[var(--acc)]">
              <span className="flex h-10 shrink-0 items-center rounded-xl bg-white dark:bg-white/10 px-3 text-[15px] font-semibold text-ink">
                +62
              </span>
              <input
                className="min-w-0 flex-1 bg-transparent text-[20px] font-medium tracking-tight text-ink caret-[var(--acc)] outline-none placeholder:text-ink/25"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={formatPhone(form.phone)}
                onChange={(e) => setF("phone", e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 13))}
                placeholder="812-3456-7890"
              />
            </div>
            {errors.phone && <p className="mt-2 text-sm text-red-400">{errors.phone}</p>}
          </label>

          {/* Email (optional) */}
          <label className="block">
            <span className={label}>
              Email <span className="normal-case tracking-normal text-ink/25">(optional)</span>
            </span>
            <input
              className={field}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setF("email", e.target.value)}
              placeholder="you@email.com"
            />
            {errors.email && <p className="mt-2 text-sm text-red-400">{errors.email}</p>}
          </label>

          {/* Date of birth (required, can't be changed later) */}
          <label className="block">
            <span className={label}>Date of birth</span>
            <input
              className={`${field} ${form.birthDate ? "" : "text-ink/30"}`}
              type="date"
              required
              max={today}
              autoComplete="bday"
              value={form.birthDate}
              onChange={(e) => setF("birthDate", e.target.value)}
            />
            {errors.birthDate ? (
              <p className="mt-2 text-sm text-red-400">{errors.birthDate}</p>
            ) : (
              <p className="mt-2 text-[12px] leading-snug text-ink/40">
                We&rsquo;ll send you a birthday voucher. Make sure it&rsquo;s right: it can&rsquo;t be changed later.
              </p>
            )}
          </label>
        </div>

        <div className="min-h-8 flex-1" />

        <button type="submit" disabled={loading} className={darkPrimaryBtn}>
          {loading ? "Processing…" : "Create account"}
        </button>

        <p className="mt-4 text-center text-[12px] leading-snug text-ink/40">
          By signing up, you agree to our{" "}
          <button type="button" onClick={() => setLegal("terms")} className="font-medium text-ink/70 underline underline-offset-2">
            Terms of Service
          </button>{" "}
          and{" "}
          <button type="button" onClick={() => setLegal("privacy")} className="font-medium text-ink/70 underline underline-offset-2">
            Privacy Policy
          </button>
          <br />
          and to receive a one-time OTP code via SMS.
        </p>

        <p className="mt-6 text-center text-[15px] text-ink/50">
          Already have an account?{" "}
          <Link href="/onboarding/login" className="font-semibold text-ink">
            Sign in
          </Link>
        </p>
      </form>

      <LegalSheet doc={legal} onClose={() => setLegal(null)} />
    </DarkScreen>
  );
}

/* ── Main ── */
export default function RegisterPage() {
  const router = useKlienRouter();
  const [form, setForm] = useState<Form>({ name: "", phone: "", email: "", birthDate: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function setF(k: keyof Form, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: "" }));
  }

  function validate() {
    const today = new Date().toISOString().slice(0, 10);
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (form.phone.length < 8) e.phone = "Invalid phone number";
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.birthDate) e.birthDate = "Date of birth is required";
    else if (form.birthDate > today) e.birthDate = "Date of birth can't be in the future";
    return e;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    // TODO: panggil API pendaftaran
    setTimeout(() => router.push("/onboarding/register/success"), 1000);
  }

  return (
    <FormStep
      form={form}
      setF={setF}
      errors={errors}
      loading={loading}
      onSubmit={handleSubmit}
      onBack={() => router.push("/onboarding/login")}
    />
  );
}
