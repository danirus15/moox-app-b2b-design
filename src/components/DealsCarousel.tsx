import Link from "@/components/KlienLink";
import { ChevronRight } from "lucide-react";
import { deals, discountPct, formatRp } from "@/data/deals";

/** Home "Deals & Discounts": product photo, name, price (struck-through original when discounted), promo label. */
export default function DealsCarousel({ titleClass }: { titleClass: string }) {
  return (
    <section className="mt-7">
      <div className="mb-3 flex items-center justify-between px-5">
        <h2 className={titleClass}>Deals &amp; Discounts</h2>
        <Link
          href="/shop"
          className="flex items-center gap-0.5 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-[#1A1D50] dark:bg-card dark:text-ink"
        >
          Shop <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2">
        {deals.map((d) => {
          const pct = discountPct(d);
          return (
            <Link
              key={d.id}
              href={`/shop?product=${d.slug}`}
              className="group flex w-[176px] shrink-0 snap-start flex-col text-center transition active:scale-[0.98]"
            >
              {/* photo on a clean white tile */}
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-white px-3 dark:bg-white/95">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.image} alt={d.name} className="max-h-full w-full object-contain transition group-hover:scale-105" />
                {pct && (
                  <span className="absolute left-2 top-2 rounded-full bg-[#e5484d] px-2 py-0.5 text-[11px] font-bold text-white">
                    -{pct}%
                  </span>
                )}
              </div>

              {/* name, price, note: centered like the store's product grid */}
              <p className="mt-3 truncate text-[15px] font-bold uppercase tracking-[0.08em] text-[#1A1D50] dark:text-ink">
                {d.name}
              </p>
              <p className="mt-0.5 flex flex-wrap items-baseline justify-center gap-x-1.5 text-sm">
                {d.originalPrice && pct && <span className="text-xs text-ink/40 line-through">{formatRp(d.originalPrice)}</span>}
                <span className={pct ? "font-semibold text-[#e5484d]" : "text-[#1A1D50] dark:text-ink"}>{formatRp(d.price)}</span>
              </p>
              {d.note && <p className="mt-0.5 truncate text-[13px] text-ink/55">{d.note}</p>}
            </Link>
          );
        })}
        <span aria-hidden="true" className="w-1 shrink-0" />
      </div>
    </section>
  );
}
