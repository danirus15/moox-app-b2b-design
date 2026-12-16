import type { Metadata } from "next";
import Link from "@/components/KlienLink";
import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Glasses,
  CircleQuestionMark,
  FileText,
  MessageSquareText,
  Pencil,
  ShieldCheck,
  SunMoon,
  UserRound,
} from "lucide-react";
import { SettingsGroup, SettingsRow, settingsCard } from "@/components/SettingsList";
import Toggle from "@/components/Toggle";
import SignOutButton from "@/components/SignOutButton";
import BackButton from "@/components/BackButton";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";

export const metadata: Metadata = {
  title: "Profile — MOO",
};

type Row = { label: string; href: string; icon: LucideIcon };

const generalRows: Row[] = [
  { label: "Edit Profile", href: "/profile/edit", icon: UserRound },
  { label: "Devices", href: "/moox/devices", icon: Glasses },
  { label: "Notifications", href: "/profile/notifications", icon: Bell },
  { label: "Permissions", href: "/profile/permissions", icon: ShieldCheck },
];

const supportRows: Row[] = [
  { label: "FAQs", href: "/faqs", icon: CircleQuestionMark },
  { label: "Terms & Policy", href: "/terms", icon: FileText },
  { label: "Feedback", href: "/feedback", icon: MessageSquareText },
];

export default function ProfilePage() {
  return (
    <main className={`${mooxPageBg} min-h-full pb-16`}>
      <MooxBackground />

      {/* Header: back · edit */}
      <header className="flex items-center justify-between px-5 pt-12">
        <BackButton />
        <Link
          href="/profile/edit"
          aria-label="Edit profile"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10"
        >
          <Pencil className="h-5 w-5" />
        </Link>
      </header>

      {/* Profile photo + name */}
      <section className="flex flex-col items-center px-5 pt-2 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/img-profile.png"
          alt="Arrad Fajri"
          className="h-24 w-24 rounded-full object-cover shadow-[0_10px_30px_-12px_rgba(28,43,75,0.45)] ring-4 ring-white dark:ring-white/15"
        />
        <h1 className="mt-4 text-[24px] font-semibold tracking-tight text-ink">Arrad Fajri</h1>
      </section>

      <div className="px-5">
        <SettingsGroup title="General">
          {generalRows.map((r) => (
            <SettingsRow key={r.href} {...r} />
          ))}
          {/* Appearance: dark mode switch */}
          <SettingsRow icon={SunMoon} label="Dark Mode" trailing={<Toggle />} />
        </SettingsGroup>

        <SettingsGroup title="Support">
          {supportRows.map((r) => (
            <SettingsRow key={r.href} {...r} />
          ))}
        </SettingsGroup>

        <div className={`mt-6 ${settingsCard}`}>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
