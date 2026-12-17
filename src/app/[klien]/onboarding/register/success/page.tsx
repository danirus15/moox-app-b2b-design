import Link from "@/components/KlienLink";
import { ClientLockup } from "@/components/ClientLogo";
import { DarkScreen, MooxHero, darkPrimaryBtn } from "@/components/AuthDark";

export default function RegisterSuccessPage() {
  return (
    <DarkScreen className="pt-14">
      <ClientLockup />
      <div className="flex flex-1 items-center justify-center">
        <MooxHero>
          {/* Success check badge */}
          <span className="absolute bottom-[14%] right-[14%] flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--acc2)] to-[var(--acc)] shadow-lg ring-4 ring-white dark:ring-[#050d26]">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-white" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
        </MooxHero>
      </div>

      <div className="text-center">
        <h1 className="text-[40px] font-semibold leading-none tracking-tight">You&rsquo;re all set!</h1>
        <p className="mx-auto mt-3 max-w-[300px] text-[15px] leading-snug text-ink/50">
          Your MOOX account has been created. Sign in with your phone number to start your experience.
        </p>
      </div>

      <div className="mt-10">
        <Link href="/onboarding/login" className={darkPrimaryBtn}>
          Sign in
        </Link>
      </div>

      <p className="mt-6 text-center text-[15px] text-ink/50">
        Need help?{" "}
        <Link href="/faqs" className="font-semibold text-ink">
          Visit FAQ
        </Link>
      </p>
    </DarkScreen>
  );
}
