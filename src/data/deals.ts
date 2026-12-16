export type Deal = {
  id: string;
  name: string;
  image: string;
  /** Selling price (Rp). */
  price: number;
  /** Price before discount (Rp). Shown struck through when set. */
  originalPrice?: number;
  /** Promo label, e.g. "Valentine", "Best Seller". Discounted items also get a "-N%" badge. */
  label?: string;
  note?: string;
  /** kacamatamoo.com product slug: opens /products/<slug> inside the Shop tab. */
  slug: string;
};

/**
 * Home "Deals & Discounts" carousel. Products and `price` match kacamatamoo.com (Nov 2026);
 * `originalPrice` and labels are sample promo data. TODO: from the shop API.
 */
export const deals: Deal[] = [
  {
    id: "sq9001",
    name: "Square SQ9001",
    image: "/shop/axaka-frame-2.png",
    price: 189_000,
    originalPrice: 239_000,
    label: "Valentine",
    note: "Valentine Edition",
    slug: "square-sq9001",
  },
  {
    id: "co1207",
    name: "Clip On CO1207",
    image: "/shop/axaka-frame-3.png",
    price: 289_000,
    originalPrice: 359_000,
    label: "Best Seller",
    note: "Valentine Edition",
    slug: "clip-on-co1207",
  },
  {
    id: "sq68360",
    name: "Square SQ68360",
    image: "/shop/axaka-frame-4.png",
    price: 189_000,
    label: "New",
    note: "Valentine Edition",
    slug: "square-sq68360",
  },
  {
    id: "sq9228",
    name: "Square SQ9228",
    image: "/shop/axaka-frame-5.png",
    price: 149_000,
    originalPrice: 189_000,
    label: "Bundle",
    note: "Frame + lens",
    slug: "square-sq9228",
  },
];

export const formatRp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export function discountPct(d: Deal): number | null {
  return d.originalPrice && d.originalPrice > d.price ? Math.round((1 - d.price / d.originalPrice) * 100) : null;
}
