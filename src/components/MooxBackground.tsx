/**
 * Soft MOOX-green gradient used behind every Moox (Version 1) screen.
 * Put it as the first child of a `relative isolate` container: the light blobs (and the dark-mode glow) sit
 * at -z-10, above the container's own background and below its content.
 */
export const mooxPageBg = "relative isolate bg-[var(--pg)] dark:bg-[#050d26]";

export default function MooxBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Dark mode: deep navy with the client's glow from the top-left */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(130%_55%_at_15%_0%,var(--glow1)_0%,var(--glow2)_22%,var(--glow3)_45%,transparent_70%)] dark:block" />
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[var(--blob-a)] opacity-50 blur-3xl dark:opacity-0" />
      <div className="absolute -right-24 top-24 h-72 w-72 rounded-full bg-[var(--blob-a)] opacity-40 blur-3xl dark:opacity-0" />
      <div className="absolute left-1/4 top-[45%] h-64 w-64 rounded-full bg-[var(--blob-b)] opacity-50 blur-3xl dark:opacity-0" />
      <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-[var(--blob-a)] opacity-35 blur-3xl dark:opacity-0" />
      <div className="absolute -bottom-20 right-0 h-64 w-64 rounded-full bg-[var(--blob-b)] opacity-35 blur-3xl dark:opacity-0" />
    </div>
  );
}
