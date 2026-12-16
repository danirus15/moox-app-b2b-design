import { MooxIcon } from "./icons";

/** "moo✕" lowercase wordmark — the ✕ is the Moox sparkle mark. */
export function MooxWordmark({
  className = "",
  iconClassName = "",
}: {
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center font-bold tracking-tight ${className}`}>
      moo
      <MooxIcon className={`ml-[0.05em] h-[0.82em] w-[0.82em] ${iconClassName}`} />
    </span>
  );
}

/** "MOO" uppercase wordmark with the O's tinted. */
export function MooWordmark({ className = "" }: { className?: string }) {
  return (
    <img src="/img/logo-moo.svg" alt="MOO" className={`h-8 w-auto dark:brightness-0 dark:invert ${className}`} />
  );
}

/** "KACAMATA MOO" lockup used on the Location header. Inherits text color. */
export function KacamatamooWordmark({ className = "" }: { className?: string }) {
  return (
    <span className="flex justify-center pb-2">
      <img src="/img/logo-kamacatamoo.svg" alt="Glasses" className="w-1/2 dark:brightness-0 dark:invert" />
    </span>
  );
}
