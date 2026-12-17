"use client";

import { CLIENT_LOGO, useClient } from "@/lib/client";

/** Logo klien yang sedang dibuka. `plain`: warna asli juga di dark mode (untuk alas putih). */
export default function ClientLogo({ plain = false, className = "" }: { plain?: boolean; className?: string }) {
  const logo = CLIENT_LOGO[useClient()];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo.src} alt={logo.alt} className={`${logo.heightClass} w-auto ${plain ? "" : logo.darkClass ?? ""} ${className}`} />
  );
}

/** Logo klien berdampingan dengan logo MOOX, sama seperti header dashboard. */
export function ClientLockup() {
  return (
    <div className="flex items-center justify-center gap-3.5">
      <ClientLogo />
      <span className="h-7 w-px bg-ink/15 dark:bg-white/20" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/logo-moox-color.svg" alt="MOOX" className="h-5 w-auto dark:brightness-0 dark:invert" />
    </div>
  );
}
