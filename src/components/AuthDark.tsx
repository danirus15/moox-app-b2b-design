import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";

/* Shared onboarding UI: MOOX gradient screen, hero logo, Google mark.
   Used by login (welcome), register and register success. */

/** Full-height MOOX-gradient screen used by the onboarding (login / sign up) pages. */
export function DarkScreen({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${mooxPageBg} flex min-h-full flex-col px-6 pb-8 text-ink ${className}`}>
      <MooxBackground />
      {children}
    </div>
  );
}

/** MOOX ✕ mark (x-logo-color.png in light mode, x-logo.png in dark) with a soft teal glow and slowly rotating orbit rings. */
export function MooxHero({
  size = "lg",
  children,
}: {
  size?: "lg" | "md";
  /** Optional badge rendered on top of the logo (e.g. a success check). */
  children?: React.ReactNode;
}) {
  const box = size === "lg" ? "h-64 w-64" : "h-48 w-48";
  const logo = size === "lg" ? "h-48 w-48" : "h-36 w-36";
  return (
    <div className={`relative flex items-center justify-center ${box}`}>
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(var(--acc-rgb)_/_0.35)_0%,rgb(var(--acc-rgb)_/_0.12)_45%,transparent_70%)] blur-xl" />
      <div className="absolute inset-[6%] animate-[spin_40s_linear_infinite] rounded-full border border-dashed border-ink/15" />
      <div className="absolute inset-[19%] animate-[spin_28s_linear_infinite_reverse] rounded-full border border-dotted border-ink/20" />
      {/* light mode: navy ✕ (x-logo-color.png) · dark mode: white ✕ (x-logo.png) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/x-logo-color.png" alt="MOOX" className={`relative block object-contain dark:hidden ${logo}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/x-logo.png"
        alt=""
        aria-hidden="true"
        className={`relative hidden object-contain drop-shadow-[0_0_24px_rgb(var(--acc-rgb)_/_0.55)] dark:block ${logo}`}
      />
      {children}
    </div>
  );
}

/** Google "G" mark. */
export function GoogleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export const darkPrimaryBtn =
  "flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgb(var(--acc-rgb)_/_0.8)] transition hover:opacity-90 active:scale-[0.99] disabled:opacity-50";

export const darkSecondaryBtn =
  "flex w-full items-center justify-center gap-2.5 rounded-full bg-white py-4 text-[15px] font-semibold text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] transition hover:bg-white/80 active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:bg-white/10";

/* ── Dark form building blocks (register form, login phone + OTP) ── */

/** Underlined dark text field that lights up teal on focus. */
export const darkField =
  "w-full border-b border-ink/15 bg-transparent pb-3 pt-2 text-[20px] font-medium tracking-tight text-ink caret-[var(--acc)] outline-none transition placeholder:text-ink/25 focus:border-[var(--acc)]";

/** Small uppercase label above a dark field. */
export const darkLabel = "text-[12px] font-semibold uppercase tracking-[0.08em] text-ink/40";

/** Back button + small MOOX logo, then a big left-aligned title and subtitle. */
export function DarkFormHeader({
  onBack,
  title,
  subtitle,
}: {
  onBack: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
}) {
  return (
    <>
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] transition hover:bg-white/80 dark:bg-white/10"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/x-logo-color.png" alt="MOOX" className="block h-16 w-16 object-contain dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/x-logo.png" alt="" aria-hidden="true" className="hidden h-16 w-16 object-contain drop-shadow-[0_0_14px_rgb(var(--acc-rgb)_/_0.55)] dark:block" />
      </div>

      <div className="mt-6">
        <h1 className="text-[32px] font-semibold leading-[1.1] tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] text-ink/50">{subtitle}</p>}
      </div>
    </>
  );
}
