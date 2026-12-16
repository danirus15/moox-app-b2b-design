import Link from "@/components/KlienLink";
import type { SVGProps } from "react";
import { CalendarDays, ChevronRight, Eye, MapPin, Tag } from "lucide-react";
import LoyaltyCard from "@/components/LoyaltyCard";
import { blueCard as blueCardBase, blueCardPress, tile, tileLabel } from "@/components/cardStyles";
import { formatShortDate, getStore, getUpcomingBooking } from "@/data/booking";
import { getLatestEyeCheck } from "@/data/eyecheck";
import { getLatestNews } from "@/data/news";
import NewsCard from "@/components/NewsCard";
import DealsCarousel from "@/components/DealsCarousel";
import BirthdayNotice from "@/components/BirthdayNotice";

/** Moox sparkle mark (from /img/icon-moox.svg), drawn in currentColor so it matches the Lucide icons. */
function MooxMark({ strokeWidth: _sw, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  void _sw;
  return (
    <svg viewBox="92 92 76 76" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M149.966 138.294C146.715 133.242 146.715 126.758 149.966 121.706L164.567 99.0262C166.08 96.6771 163.325 93.9201 160.974 95.433L138.294 110.034C133.242 113.285 126.758 113.285 121.706 110.034L99.0262 95.433C96.6771 93.9201 93.9201 96.6748 95.433 99.0262L110.034 121.706C113.285 126.758 113.285 133.242 110.034 138.294L95.433 160.974C93.9201 163.323 96.6748 166.08 99.0262 164.567L121.706 149.966C126.758 146.715 133.242 146.715 138.294 149.966L160.974 164.567C163.323 166.08 166.08 163.325 164.567 160.974L149.966 138.294Z" />
    </svg>
  );
}

const quickActions = [
  { href: "/profile/eye-check", label: "Eye Check", Icon: Eye },
  { href: "/booking", label: "Booking", Icon: CalendarDays },
  { href: "/moox/connect", label: "Moox", Icon: MooxMark },
  { href: "/loyalty/promos", label: "Rewards", Icon: Tag },
];

// Blue "lip" under cards, matching the design.
const cardLip = "shadow-[0_5px_0_#1b6fd6] dark:shadow-[0_5px_0_#01D3E6]";

const blueCard = `${blueCardBase} ${blueCardPress}`;
const sectionTitle = "text-xl font-bold tracking-tight text-[#1A1D50] dark:text-ink";

export default function Home() {
  const upcoming = getUpcomingBooking();
  const store = getStore(upcoming?.storeId);
  const lastCheck = getLatestEyeCheck();
  const lastCheckStore = getStore(lastCheck?.storeId);
  const latestNews = getLatestNews(3);

  return (
    <main className="min-h-full bg-[#CDE8F8] pb-36 dark:bg-page">
      {/* ── Header illustration + logo + greeting ── */}
      <header className="relative h-[232px] overflow-hidden bg-[#3fb6ef]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/home-header.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="relative flex justify-center pt-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-moo.svg" alt="MOO" className="h-8 w-auto" />
        </div>

        <h1 className="relative mt-5 px-6 text-[28px] leading-[1.15] tracking-tight text-[#1A1D50]">
          Good Morning,
          <br />
          <span className="text-[32px] font-bold">Arrad&rsquo;s</span>
        </h1>
      </header>

      <div className="px-5">
        <LoyaltyCard className="z-10 -mt-12" pointsHref="/loyalty" />

        {/* ── Quick actions ── */}
        <nav className="mt-7 grid grid-cols-4 gap-2">
          {quickActions.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className="flex flex-col items-center gap-2">
              <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/60 text-[#0f4d50] shadow-sm transition hover:bg-white dark:bg-card dark:text-teal">
                <Icon className="h-6 w-6" strokeWidth={2} />
              </span>
              <span className="text-[13px] font-medium text-[#1A1D50] dark:text-ink">{label}</span>
            </Link>
          ))}
        </nav>

        <BirthdayNotice />
      </div>

      {/* ── Promo carousel (bleeds off the right edge) ── */}
      <div className="no-scrollbar mt-6 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2">
        {/* Moox smart glasses */}
        <Link
          href="/moox/connect"
          className={`relative h-[208px] w-[158px] shrink-0 snap-start overflow-hidden rounded-2xl border-2 border-[#1b6fd6] dark:border-[#01D3E6] bg-[#0d9fdc] ${cardLip}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/banner/banner-moox.webp"
            alt="moox Smart glasses"
            className="h-full w-full scale-[1.04] object-cover object-center"
          />
        </Link>

        {/* MOO collections */}
        <Link
          href="/shop"
          className={`relative h-[208px] w-[158px] shrink-0 snap-start overflow-hidden rounded-2xl border-2 border-[#1b6fd6] dark:border-[#01D3E6] bg-[#f8f4ea] ${cardLip}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/banner/banner-2.webp" alt="MOO All Collections" className="h-full w-full object-cover object-center" />
        </Link>

        {/* Third banner */}
        <Link
          href="/shop"
          className={`relative h-[208px] w-[158px] shrink-0 snap-start overflow-hidden rounded-2xl border-2 border-[#1b6fd6] dark:border-[#01D3E6] bg-white ${cardLip}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/banner/banner-3.webp" alt="Shop promo" className="h-full w-full object-cover object-center" />
        </Link>

        {/* trailing spacer so the last card can snap fully into view */}
        <span aria-hidden="true" className="w-1 shrink-0" />
      </div>

      {/* ── Deals & Discounts (product carousel) ── */}
      <DealsCarousel titleClass={sectionTitle} />

      <div className="mt-6 space-y-7 px-5">
        {/* ── What's New (latest news + promo) ── */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className={sectionTitle}>What&rsquo;s New</h2>
            <Link
              href="/whats-new"
              className="flex items-center gap-0.5 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-[#1A1D50] dark:bg-card dark:text-ink"
            >
              More <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {latestNews.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* ── Eye Check Schedule (next upcoming booking) ── */}
        {upcoming && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className={sectionTitle}>Eye Check Schedule</h2>
              <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-[#1A1D50] dark:bg-card dark:text-ink">
                Upcoming
              </span>
            </div>

            <Link href={`/profile/bookings/${upcoming.id}`} className={blueCard}>
              <div className={tile}>
                <p className={tileLabel}>
                  <CalendarDays className="h-4 w-4" /> Date
                </p>
                <p className="mt-1.5 text-lg font-bold text-[#1A1D50] dark:text-ink">
                  {formatShortDate(upcoming.date)}
                </p>
              </div>
              <div className={`${tile} mt-3`}>
                <p className={tileLabel}>
                  <MapPin className="h-4 w-4" /> Location
                </p>
                <p className="mt-1.5 text-[15px] leading-snug text-[#1A1D50] dark:text-ink">
                  {store ? `${store.name} • ${store.address}` : "Store to be confirmed"}
                </p>
              </div>
            </Link>
          </section>
        )}

        {/* ── Eye Check (latest refraction result) ── */}
        {lastCheck && (
          <section>
            <h2 className={`${sectionTitle} mb-3`}>Eye Check</h2>

            <Link href={`/profile/eye-check/${lastCheck.id}`} className={blueCard}>
              <div className="flex items-start justify-between gap-3 px-1">
                <div>
                  <p className="text-lg font-bold text-[#1A1D50] dark:text-ink">Refraction Result</p>
                  <p className="mt-0.5 text-sm text-[#2f8f96]">
                    {formatShortDate(lastCheck.date)}
                    {lastCheckStore ? ` • ${lastCheckStore.name}` : ""}
                  </p>
                </div>
                <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-ink/30" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className={tile}>
                  <p className="text-sm text-ink/55">OD (Right)</p>
                  <p className="mt-1 text-xl font-bold text-[#1A1D50] dark:text-ink">{lastCheck.od.sphere}</p>
                </div>
                <div className={tile}>
                  <p className="text-sm text-ink/55">OS (Left)</p>
                  <p className="mt-1 text-xl font-bold text-[#1A1D50] dark:text-ink">{lastCheck.os.sphere}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#1A1D50] dark:bg-white/5 dark:text-ink">
                  Cylinder: {lastCheck.od.cylinder} / {lastCheck.os.cylinder}
                </span>
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#1A1D50] dark:bg-white/5 dark:text-ink">
                  Axis: {lastCheck.od.axis}° / {lastCheck.os.axis}°
                </span>
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#1A1D50] dark:bg-white/5 dark:text-ink">
                  PD: {lastCheck.pd} mm
                </span>
              </div>
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
