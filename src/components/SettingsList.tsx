import Link from "@/components/KlienLink";
import type { LucideIcon } from "lucide-react";
import { ChevronRightIcon } from "@/components/icons";

/* iOS-style settings list shared by Profile and Device Settings:
   titled groups of white rounded cards; each row = icon tile · label · value · chevron. */

export const settingsCard =
  "rounded-[28px] bg-white/50 p-2 shadow-[0_6px_20px_-12px_rgba(28,43,75,0.2)] dark:bg-white/[0.06]";

export function RowIcon({ icon: Icon, danger = false }: { icon: LucideIcon; danger?: boolean }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
        danger ? "bg-[#e03030]/10 text-[#e03030]" : "bg-[#f2f4f6] text-ink dark:bg-white/10"
      }`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.8} />
    </span>
  );
}

export function SettingsGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      {title && <h2 className="px-2 pb-2.5 text-[17px] font-semibold text-ink">{title}</h2>}
      <div className={settingsCard}>{children}</div>
    </section>
  );
}

type RowProps = {
  icon: LucideIcon;
  label: string;
  value?: string;
  /** Show a chevron (default: true when the row is tappable). */
  chevron?: boolean;
  danger?: boolean;
  href?: string;
  onClick?: () => void;
  trailing?: React.ReactNode;
};

export function SettingsRow({ icon, label, value, chevron, danger = false, href, onClick, trailing }: RowProps) {
  const tappable = Boolean(href || onClick);
  const showChevron = chevron ?? (tappable && !danger);
  const inner = (
    <>
      <RowIcon icon={icon} danger={danger} />
      <span className={`flex-1 text-[15px] ${danger ? "font-semibold text-[#e03030]" : "font-medium text-ink"}`}>{label}</span>
      {value && <span className="max-w-[45%] truncate text-[14px] text-ink/45">{value}</span>}
      {trailing}
      {showChevron && <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink/30" />}
    </>
  );
  const cls = `flex w-full items-center gap-3.5 rounded-2xl px-2 py-1.5 text-left transition ${
    tappable ? (danger ? "hover:bg-red-50 dark:hover:bg-white/5" : "hover:bg-black/[0.03] dark:hover:bg-white/5") : ""
  }`;
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}
