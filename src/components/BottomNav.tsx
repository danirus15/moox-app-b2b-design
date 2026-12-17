"use client";

import Image from "next/image";
import Link from "@/components/KlienLink";
import { usePathname } from "next/navigation";
import { splitKlien } from "@/lib/klien";

import navHome from "@/public/img/nav-home.svg";
import navNews from "@/public/img/nav-news.svg";
import navShop from "@/public/img/nav-shop.svg";
import navStore from "@/public/img/nav-location.svg";

// Profile uses the user's avatar instead of an icon (avatar: true).
const items = [
  { href: "/home", label: "Home", icon: navHome, match: "/home", avatar: false },
  { href: "/whats-new", label: "What's New", icon: navNews, match: "/whats-new", avatar: false },
  { href: "/shop", label: "Shop", icon: navShop, match: "/shop", avatar: false },
  { href: "/location", label: "Location", icon: navStore, match: "/location", avatar: false },
  // Moox hidden from the bar for now; re-add to show it again.
  // { href: "/moox/connect", label: "Moox", icon: navMoox /* import from "@/public/img/nav-moox.svg" */, match: "/moox", avatar: false },
  { href: "/profile", label: "Profile", icon: navHome, match: "/profile", avatar: true },
];

// Routes that hide the nav (app splash + full-bleed pairing + device settings + onboarding).
const hideNav = [
  "/",
  "/moox",
  "/moox/searching",
  "/moox/connected",
  "/moox/device/settings",
  "/moox/device/settings/name",
  "/moox/device/settings/firmware",
  "/moox/device/settings/warranty",
  "/moox/device/settings/recording",
  "/moox/device/settings/guide",
  "/moox/ai",
  "/profile",
  "/profile/transactions",
  "/profile/edit",
  "/profile/permissions",
  "/profile/notifications",
  "/booking",
  "/faqs",
  "/terms",
  "/feedback",
];

export default function BottomNav() {
  const { path: pathname } = splitKlien(usePathname());

  if (
    hideNav.includes(pathname) ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/profile/transactions") ||
    pathname.startsWith("/profile/bookings") ||
    pathname.startsWith("/loyalty") ||
    pathname.startsWith("/role") ||
    pathname.startsWith("/moox") || // Version 1 (Moox only) runs without the bottom nav
    pathname.startsWith("/moox/explore") ||
    pathname.startsWith("/whats-new/")
  )
    return null;

  return (
    <nav className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center pb-3 bg-gradient-to-t from-[#1ACED3]/60 to-transparent">
      <div className="pointer-events-auto flex w-[88%] items-center justify-between rounded-full bg-[#3d6383]/75 px-2.5 py-2 shadow-[0_12px_30px_rgba(16,24,48,0.25)] backdrop-blur-lg">
        {items.map(({ href, label, icon, match, avatar }) => {
          const active = pathname.startsWith(match);
          const external = href.startsWith("http");
          const content = avatar ? (
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
                active ? "bg-gradient-to-b from-[#3fe0f5] to-[#0a9fd8] shadow-[0_0_18px_rgba(40,210,245,0.7)]" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/img-profile.png" alt="" className="h-10 w-10 rounded-full object-cover" />
            </span>
          ) : (
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
                active ? "bg-gradient-to-b from-[#3fe0f5] to-[#0a9fd8] shadow-[0_0_18px_rgba(40,210,245,0.7)]" : ""
              }`}
            >
              {/* icons ship dark; invert to render them white on the bar */}
              <Image src={icon} alt="" className="h-7 w-7 brightness-0 invert" />
            </span>
          );
          const common = {
            "aria-label": label,
            "aria-current": active ? ("page" as const) : undefined,
            className: "flex h-12 w-12 items-center justify-center",
          };

          return external ? (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" {...common}>
              {content}
            </a>
          ) : (
            <Link key={href} href={href} {...common}>
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
