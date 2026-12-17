"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "@/components/KlienLink";
import { useSearchParams } from "next/navigation";
import { getRoles } from "@/data/roles";
import { useClient, useKlienRouter } from "@/lib/client";
import {
  DarkFormHeader,
  DarkScreen,
  GoogleIcon,
  MooxHero,
  darkLabel,
  darkPrimaryBtn,
  darkSecondaryBtn,
} from "@/components/AuthDark";
import { ClientLockup } from "@/components/ClientLogo";
import LegalSheet, { type LegalDoc } from "@/components/LegalSheet";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

/** 81234567890 → 812-3456-7890 */
function formatPhone(digits: string) {
  const a = digits.slice(0, 3);
  const b = digits.slice(3, 7);
  const c = digits.slice(7);
  return [a, b, c].filter(Boolean).join("-");
}

/* ── Step 0: Welcome ── */
function WelcomeStep({
  onPhone,
  onGoogle,
  googleLoading,
}: {
  onPhone: () => void;
  onGoogle: () => void;
  googleLoading: boolean;
}) {
  const [legal, setLegal] = useState<LegalDoc | null>(null);

  return (
    <DarkScreen className="pt-14">
      <ClientLockup />
      {/* Hero: MOOX logo */}
      <div className="flex flex-1 items-center justify-center">
        <MooxHero />
      </div>

      {/* Copy */}
      <div className="text-center">
        <h1 className="text-[44px] font-semibold leading-none tracking-tight">Welcome</h1>
        <p className="mt-3 text-[15px] text-ink/50">Your journey starts from here</p>
      </div>

      {/* Actions */}
      <div className="mt-10 space-y-3">
        <button
          type="button"
          onClick={onPhone}
          className={darkPrimaryBtn}
        >
          Continue with Phone
        </button>
        <button
          type="button"
          onClick={onGoogle}
          disabled={googleLoading}
          className={darkSecondaryBtn}
        >
          <GoogleIcon className="h-5 w-5" />
          {googleLoading ? "Connecting…" : "Continue with Google"}
        </button>
      </div>

      <p className="mt-5 text-center text-[12px] leading-snug text-ink/40">
        By pressing on &ldquo;Continue with&hellip;&rdquo; you agree
        <br />
        to our{" "}
        <button type="button" onClick={() => setLegal("terms")} className="font-medium text-ink/70 underline underline-offset-2">
          Terms of Service
        </button>{" "}
        and{" "}
        <button type="button" onClick={() => setLegal("privacy")} className="font-medium text-ink/70 underline underline-offset-2">
          Privacy Policy
        </button>
      </p>

      <p className="mt-6 text-center text-[15px] text-ink/50">
        Don&rsquo;t have an account?{" "}
        <Link href="/onboarding/register" className="font-semibold text-ink">
          Sign up
        </Link>
      </p>

      <LegalSheet doc={legal} onClose={() => setLegal(null)} />
    </DarkScreen>
  );
}

/* ── Step 1: Phone ── */
function PhoneStep({
  phone,
  onChange,
  onSubmit,
  loading,
  error,
  onBack,
}: {
  phone: string;
  onBack: () => void;
  onChange: (v: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  error: string;
}) {
  const [legal, setLegal] = useState<LegalDoc | null>(null);

  return (
    <DarkScreen className="pt-12">
      <DarkFormHeader
        onBack={onBack}
        title={<>Welcome<br />back</>}
        subtitle="Sign in with your phone number"
      />

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-1 flex-col">
        <label className="block">
          <span className={darkLabel}>Phone number</span>
          <div className="flex items-center gap-3 border-b border-ink/15 pb-2 pt-2 transition focus-within:border-[var(--acc)]">
            <span className="flex h-10 shrink-0 items-center rounded-xl bg-white dark:bg-white/10 px-3 text-[15px] font-semibold text-ink">
              +62
            </span>
            <input
              className="min-w-0 flex-1 bg-transparent text-[20px] font-medium tracking-tight text-ink caret-[var(--acc)] outline-none placeholder:text-ink/25"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={formatPhone(phone)}
              onChange={(e) => onChange(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 13))}
              placeholder="812-3456-7890"
              autoFocus
            />
          </div>
          {error ? (
            <p className="mt-2 text-sm text-red-400">{error}</p>
          ) : (
            <p className="mt-2 text-[12px] leading-snug text-ink/40">
              We&rsquo;ll send a one-time OTP code to this number via SMS.
            </p>
          )}
        </label>

        <div className="min-h-8 flex-1" />

        <button type="submit" disabled={loading || phone.length < 8} className={darkPrimaryBtn}>
          {loading ? "Sending…" : "Continue"}
        </button>

        <p className="mt-4 text-center text-[12px] leading-snug text-ink/40">
          By continuing, you agree to our{" "}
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
          Don&rsquo;t have an account?{" "}
          <Link href="/onboarding/register" className="font-semibold text-ink">
            Sign up
          </Link>
        </p>
      </form>

      <LegalSheet doc={legal} onClose={() => setLegal(null)} />
    </DarkScreen>
  );
}

/* ── Step 2: OTP ── */
function OtpStep({
  phone,
  onBack,
  onSubmit,
  loading,
  error,
}: {
  phone: string;
  onBack: () => void;
  onSubmit: (code: string) => void;
  loading: boolean;
  error: string;
}) {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [countdown]);

  function handleChange(i: number, val: string) {
    const ch = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (ch && i < OTP_LENGTH - 1) inputRefs.current[i + 1]?.focus();
    if (next.every((d) => d !== "")) onSubmit(next.join(""));
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputRefs.current[i - 1]?.focus();
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = [...digits];
    pasted.split("").forEach((ch, idx) => { next[idx] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
    if (pasted.length === OTP_LENGTH) onSubmit(pasted);
  }

  async function handleResend() {
    setResending(true);
    await new Promise((r) => setTimeout(r, 800));
    setResending(false);
    setCountdown(RESEND_SECONDS);
    setDigits(Array(OTP_LENGTH).fill(""));
    inputRefs.current[0]?.focus();
  }

  const complete = digits.every((d) => d !== "");

  return (
    <DarkScreen className="pt-12">
      <DarkFormHeader
        onBack={onBack}
        title={<>Enter the code<br />we sent you</>}
        subtitle={
          <>
            Sent via SMS to <span className="font-semibold text-ink">+62 {formatPhone(phone)}</span>
          </>
        }
      />

      <div className="mt-8 flex flex-1 flex-col">
        <span className={darkLabel}>Verification code</span>

        {/* OTP boxes */}
        <div className="mt-3 flex justify-between gap-2" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              className={`h-14 w-full min-w-0 rounded-xl bg-white dark:bg-white/10 text-center text-2xl font-semibold text-ink caret-[var(--acc)] outline-none ring-1 transition
                ${d ? "ring-ink/30" : "ring-transparent"} shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] focus:ring-2 focus:ring-[var(--acc)]`}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              autoFocus={i === 0}
            />
          ))}
        </div>
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        <div className="mt-5 text-[15px] text-ink/50">
          {countdown > 0 ? (
            <span>Resend code in <span className="font-semibold text-ink">{countdown}s</span></span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="font-semibold text-ink disabled:opacity-50"
            >
              {resending ? "Sending…" : "Resend code"}
            </button>
          )}
        </div>

        <div className="min-h-8 flex-1" />

        <button
          type="button"
          disabled={loading || !complete}
          onClick={() => onSubmit(digits.join(""))}
          className={darkPrimaryBtn}
        >
          {loading ? "Verifying…" : "Verify"}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 w-full text-center text-[15px] font-semibold text-ink/50 transition hover:text-ink"
        >
          Change phone number
        </button>
      </div>
    </DarkScreen>
  );
}

/* ── Main ── */
type Step = "welcome" | "phone" | "otp";
const STEPS: Step[] = ["welcome", "phone", "otp"];

/** Demo number so the OTP screen can be opened directly from the sidebar. */
const DEMO_PHONE = "81234567890";

function LoginFlow({ initialStep }: { initialStep: Step }) {
  const router = useKlienRouter();
  const [step, setStep] = useState<Step>(initialStep);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [phone, setPhone] = useState(initialStep === "otp" ? DEMO_PHONE : "");
  const [phoneError, setPhoneError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [loading, setLoading] = useState(false);

  // Klien yang punya daftar role memilih role dulu setelah masuk
  const home = getRoles(useClient()).length > 0 ? "/role" : "/moox/device";

  function handlePhoneSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (phone.length < 8) { setPhoneError("Invalid phone number"); return; }
    setPhoneError("");
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); }, 800);
  }

  function handleOtpSubmit(code: string) {
    if (code.length < OTP_LENGTH) { setOtpError("Enter the 6-digit OTP code"); return; }
    setOtpError("");
    setLoading(true);
    // TODO: verifikasi OTP via API
    setTimeout(() => router.replace(home), 1000);
  }

  function handleGoogle() {
    setGoogleLoading(true);
    // TODO: Google OAuth via API
    setTimeout(() => router.replace(home), 1000);
  }

  if (step === "welcome") {
    return (
      <WelcomeStep
        onPhone={() => setStep("phone")}
        onGoogle={handleGoogle}
        googleLoading={googleLoading}
      />
    );
  }

  return step === "phone" ? (
    <PhoneStep
      phone={phone}
      onBack={() => { setStep("welcome"); setPhoneError(""); }}
      onChange={(v) => { setPhone(v); setPhoneError(""); }}
      onSubmit={handlePhoneSubmit}
      loading={loading}
      error={phoneError}
    />
  ) : (
    <OtpStep
      phone={phone}
      onBack={() => { setStep("phone"); setOtpError(""); }}
      onSubmit={handleOtpSubmit}
      loading={loading}
      error={otpError}
    />
  );
}

/** Reads ?step=phone|otp so each login step has its own preview link. */
function LoginWithParams() {
  const param = useSearchParams().get("step");
  const initialStep = STEPS.includes(param as Step) ? (param as Step) : "welcome";
  // Re-mount when the link changes so the flow starts at the requested step.
  return <LoginFlow key={initialStep} initialStep={initialStep} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-full bg-[var(--pg)] dark:bg-[#050d26]" />}>
      <LoginWithParams />
    </Suspense>
  );
}
