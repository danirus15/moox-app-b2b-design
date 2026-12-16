export type NewsCategory = "New Launch" | "Events" | "Collaboration" | "Tips" | "Promo";

export type NewsItem = {
  id: string;
  category: NewsCategory;
  title: string;
  excerpt: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  image: string;
  body: string[];
  /** Promo validity line, shown on promo items. */
  period?: string;
  cta?: { label: string; href: string };
};

export const newsFilters = ["All", "New Launch", "Events", "Collaboration", "Tips", "Promo"] as const;
export type NewsFilter = (typeof newsFilters)[number];

/** Newest first. */
export const news: NewsItem[] = [
  {
    id: "promo-1111",
    category: "Promo",
    title: "11.11 Sale: Up to 40% Off Frames",
    excerpt: "Our biggest frame sale of the year, in all Kacamatamoo stores and online.",
    date: "2026-11-01",
    image: "/img/banner/banner-2.webp",
    period: "Valid 1 to 11 November 2026",
    body: [
      "Celebrate 11.11 with up to 40% off selected MOO frames, in every Kacamatamoo store and on the MOO shop.",
      "Pair any discounted frame with single-vision lenses and get a free lens coating upgrade.",
      "MOO members also earn double points on every purchase during the sale period.",
    ],
    cta: { label: "Shop the Sale", href: "/shop" },
  },
  {
    id: "moox-axaka-launch",
    category: "New Launch",
    title: "Meet MOOX Axaka, Our Newest Smart Glasses",
    excerpt: "Open-ear audio, POV camera and a built-in AI assistant in one everyday frame.",
    date: "2026-10-28",
    image: "/img/banner/banner-moox.webp",
    body: [
      "MOOX Axaka is here: smart glasses that look like everyday eyewear and keep your hands free.",
      "Capture photos and videos from your point of view, listen through open-ear speakers, and ask the MOOX AI assistant anything on the go.",
      "Axaka works with prescription lenses, so you can order it fitted to your latest eye check result.",
    ],
    cta: { label: "Explore MOOX", href: "/moox/connect" },
  },
  {
    id: "promo-free-eye-check",
    category: "Promo",
    title: "Free Eye Check Every Weekend",
    excerpt: "Book a weekend slot and get your eye check done for free at any store.",
    date: "2026-10-20",
    image: "/img/banner/banner-3.webp",
    period: "Every Saturday and Sunday until 31 December 2026",
    body: [
      "Get a free, complete eye check at any Kacamatamoo store every Saturday and Sunday.",
      "Book your slot in the app to skip the queue. Your result is saved straight to your profile.",
    ],
    cta: { label: "Book Eye Check", href: "/booking" },
  },
  {
    id: "new-store-bandung",
    category: "Events",
    title: "New Kacamatamoo Store Now Open in Bandung",
    excerpt: "Visit our newest store for frames, lenses and a full eye check.",
    date: "2026-10-12",
    image: "/img/banner/banner-1.webp",
    body: [
      "Our newest Kacamatamoo store is now open in Bandung, with the full MOO collection and MOOX smart glasses on display.",
      "Drop by for a free eye check, try on the latest frames, or pick up an online order.",
    ],
    cta: { label: "Find a Store", href: "/location" },
  },
  {
    id: "promo-double-points",
    category: "Promo",
    title: "Double MOO Points on Lens Upgrades",
    excerpt: "Upgrade your lenses this month and earn twice the points.",
    date: "2026-10-05",
    image: "/img/explore/img4.jpeg",
    period: "Valid until 30 November 2026",
    body: [
      "Upgrade to blue-light, photochromic or progressive lenses and earn double MOO Points on the upgrade.",
      "Points are added to your account within 24 hours after the transaction.",
    ],
    cta: { label: "See My Points", href: "/loyalty" },
  },
  {
    id: "app-update-oct",
    category: "Tips",
    title: "App Update: Booking and Eye Check History",
    excerpt: "Book eye checks and see every past result right from the app.",
    date: "2026-09-30",
    image: "/img/explore/img1.avif",
    body: [
      "The latest MOO app update lets you book an eye check at your nearest store in a few taps.",
      "Every eye check result is now saved to your profile, so you can compare your prescription over time.",
    ],
    cta: { label: "Open Eye Check", href: "/profile/eye-check" },
  },
  {
    id: "collab-artist-capsule",
    category: "Collaboration",
    title: "MOO x Local Artists: Limited Capsule Frames",
    excerpt: "Five Indonesian illustrators, five limited frames with hand-drawn temple art.",
    date: "2026-10-24",
    image: "/img/banner/banner-2.webp",
    body: [
      "We teamed up with five local illustrators to design a limited capsule of MOO frames, each with its own hand-drawn temple art and case.",
      "Every frame comes in a numbered box and is available while stock lasts, in selected stores and on the MOO shop.",
    ],
    cta: { label: "See the Collection", href: "/shop" },
  },
  {
    id: "event-eye-care-day",
    category: "Events",
    title: "MOO Eye Care Day: Free Screening and Talks",
    excerpt: "Join us for free eye screening, mini talks with optometrists and kids activities.",
    date: "2026-10-16",
    image: "/img/banner/banner-3.webp",
    body: [
      "MOO Eye Care Day brings free eye screening, short talks with our optometrists and fun activities for kids to selected Kacamatamoo stores.",
      "Book an eye check slot in the app to skip the line on the day.",
    ],
    cta: { label: "Book Eye Check", href: "/booking" },
  },
  {
    id: "tips-face-shape",
    category: "Tips",
    title: "How to Pick Frames for Your Face Shape",
    excerpt: "A quick guide to finding frames that balance your features.",
    date: "2026-09-22",
    image: "/img/explore/img4.jpeg",
    body: [
      "Round face? Angular or rectangular frames add definition. Square face? Softer round or oval frames balance strong lines.",
      "Oval faces suit almost any shape, so play with bold colors. Heart-shaped faces look great in frames that are wider at the bottom.",
      "Still unsure? Our store team can help you try a few shapes in minutes.",
    ],
    cta: { label: "Find a Store", href: "/location" },
  },
];

export function getNews(id: string): NewsItem | undefined {
  return news.find((n) => n.id === id);
}

export function getLatestNews(count = 3): NewsItem[] {
  return [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, count);
}
