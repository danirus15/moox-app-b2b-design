"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "@/components/KlienLink";
import {
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  EllipsisVertical,
  Phone,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { stores as bookingStores } from "@/data/booking";

/* ── Store data (from the booking store list) ── */
const IMAGES = ["/img/store/store-1.jpg", "/img/store/store-2.png", "/img/store/store-3.png"];
const stores = bookingStores.map((s, i) => ({
  ...s,
  phone: "+62 21 1234 5678",
  img: IMAGES[i % IMAGES.length],
  kind: "Optical store · Eye check",
}));
type StoreItem = (typeof stores)[number];

/* ── Bookmarks: per-viewer, kept in localStorage ── */
const KEY = "moo-store-bookmarks";
const EVENT = "moo-store-bookmarks";
const EMPTY: string[] = [];
let cache: { raw: string | null; ids: string[] } = { raw: null, ids: EMPTY };

function readBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) cache = { raw, ids: raw ? (JSON.parse(raw) as string[]) : EMPTY };
    return cache.ids;
  } catch {
    return EMPTY;
  }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
function toggleBookmark(id: string) {
  const ids = readBookmarks();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Google-Maps-style "directions" mark: a diamond with a right-turn arrow. */
function DirectionsIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M21.71 11.29l-9-9a1 1 0 0 0-1.42 0l-9 9a1 1 0 0 0 0 1.42l9 9a1 1 0 0 0 1.42 0l9-9a1 1 0 0 0 0-1.42ZM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5-3.5 3.5Z" />
    </svg>
  );
}

const directionsUrl = (s: StoreItem) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.address}`)}`;

/* ── One row ── */
function StoreRow({
  store,
  saved,
  menuOpen,
  onMenu,
  openUp,
}: {
  store: StoreItem;
  saved: boolean;
  menuOpen: boolean;
  onMenu: (open: boolean) => void;
  openUp: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // close the menu on outside tap
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onMenu(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuOpen, onMenu]);

  const action =
    "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-ink transition hover:bg-black/5 dark:hover:bg-white/10";

  return (
    <div ref={ref} className="relative flex items-center gap-3 py-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={store.img} alt="" className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover" />

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-base font-semibold leading-snug text-[#1A1D50] dark:text-ink">
          {store.name}
          {saved && (
            <BookmarkCheck className="ml-1 inline h-4 w-4 align-[-2px] text-[#1b6fd6] dark:text-[#01D3E6]" />
          )}
        </p>
        <p className="truncate text-sm text-ink/60">{store.city}</p>
        <p className="truncate text-xs text-ink/45">{store.kind}</p>
      </div>

      {/* direction + more */}
      <a
        href={directionsUrl(store)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Directions to ${store.name}`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dbe8fd] text-[#0b57d0] transition hover:bg-[#cddffb] dark:bg-[#01D3E6]/15 dark:text-[#01D3E6]"
      >
        <DirectionsIcon className="h-5 w-5" />
      </a>
      <button
        type="button"
        aria-label="More actions"
        aria-expanded={menuOpen}
        onClick={() => onMenu(!menuOpen)}
        className="-mr-2 flex h-10 w-8 shrink-0 items-center justify-center rounded-full text-ink/60 transition hover:bg-black/5 dark:hover:bg-white/10"
      >
        <EllipsisVertical className="h-5 w-5" />
      </button>

      {/* floating action menu: Call · Booking · Bookmark */}
      {menuOpen && (
        <div
          role="menu"
          className={`animate-sheet-up absolute right-0 z-30 w-44 overflow-hidden rounded-2xl bg-white py-1.5 shadow-[0_8px_30px_rgba(16,24,48,0.18)] ring-1 ring-black/5 dark:bg-card dark:ring-white/10 ${
            openUp ? "bottom-full -mb-2" : "top-full -mt-3"
          }`}
        >
          <a role="menuitem" href={`tel:${store.phone.replace(/\s/g, "")}`} className={action}>
            <Phone className="h-4 w-4 text-ink/60" /> Call
          </a>
          <Link role="menuitem" href={`/booking?store=${store.id}`} className={action}>
            <CalendarDays className="h-4 w-4 text-ink/60" /> Booking
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              toggleBookmark(store.id);
              onMenu(false);
            }}
            className={action}
          >
            {saved ? (
              <BookmarkCheck className="h-4 w-4 text-[#1b6fd6] dark:text-[#01D3E6]" />
            ) : (
              <Bookmark className="h-4 w-4 text-ink/60" />
            )}
            {saved ? "Remove bookmark" : "Bookmark"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Page body ── */
export default function StoreFinder() {
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const bookmarks = useSyncExternalStore(subscribe, readBookmarks, () => EMPTY);
  const searchRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const list = stores
    .filter((s) => !savedOnly || bookmarks.includes(s.id))
    .filter((s) => !q || `${s.name} ${s.city} ${s.address}`.toLowerCase().includes(q));

  const emptySaved = savedOnly && bookmarks.length === 0;

  return (
    <>
      {/* Search + bookmarks toggle */}
      <div className="mt-6 flex items-center gap-3">
        <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#2a78d8]/30 bg-white/80 px-4 py-3.5 shadow-sm dark:border-[#01D3E6]/30 dark:bg-card">
          <Search className="h-5 w-5 shrink-0 text-ink/40" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search store or city"
            className="w-full bg-transparent text-base font-medium text-ink outline-none placeholder:text-ink/40"
          />
        </div>
        <button
          type="button"
          aria-label={savedOnly ? "Show all stores" : "Show bookmarked stores"}
          aria-pressed={savedOnly}
          onClick={() => {
            setSavedOnly((v) => !v);
            setMenuFor(null);
          }}
          className={`relative flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-2xl shadow-sm transition ${
            savedOnly
              ? "bg-gradient-to-br from-[#1b6fd6] to-[#16c0c6] text-white"
              : "border border-[#2a78d8]/30 bg-white/80 text-ink dark:border-[#01D3E6]/30 dark:bg-card"
          }`}
        >
          {savedOnly ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
          {bookmarks.length > 0 && !savedOnly && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1b6fd6] px-1 text-[11px] font-bold text-white">
              {bookmarks.length}
            </span>
          )}
        </button>
      </div>

      <div className="mt-7 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[#1A1D50] dark:text-ink">
          {savedOnly ? "Saved Stores" : "Nearest Stores"}
        </h1>
        {savedOnly && (
          <button
            type="button"
            onClick={() => setSavedOnly(false)}
            className="flex items-center gap-1 text-sm font-semibold text-ink/55"
          >
            <X className="h-4 w-4" /> Close
          </button>
        )}
      </div>

      {emptySaved ? (
        /* No bookmarks yet → nudge to search */
        <div className="mt-6 flex flex-col items-center rounded-[24px] border border-[#2a78d8] bg-[#e7f3fc] px-6 py-10 text-center shadow-[0_5px_0_#1b6fd6] dark:border-[#01D3E6] dark:bg-card dark:shadow-[0_5px_0_#01D3E6]">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#1b6fd6] dark:bg-white/10 dark:text-[#01D3E6]">
            <Bookmark className="h-7 w-7" />
          </span>
          <p className="mt-4 text-lg font-semibold text-[#1A1D50] dark:text-ink">No saved stores yet</p>
          <p className="mt-1 max-w-[16rem] text-sm text-ink/55">
            Search for a store, tap the ⋮ menu, then choose Bookmark to save it here.
          </p>
          <button
            type="button"
            onClick={() => {
              setSavedOnly(false);
              searchRef.current?.focus();
            }}
            className="mt-6 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] px-6 py-3 text-base font-semibold text-white shadow-lg"
          >
            <Search className="h-4 w-4" /> Search stores
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <SearchX className="h-10 w-10 text-ink/30" />
          <p className="mt-3 text-base font-semibold text-ink">No stores found</p>
          <p className="mt-1 text-sm text-ink/50">Try another store name or city.</p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-[#2a78d8]/20 rounded-[24px] border border-[#2a78d8] bg-[#e7f3fc] px-4 shadow-[0_5px_0_#1b6fd6] dark:divide-[#01D3E6]/20 dark:border-[#01D3E6] dark:bg-card dark:shadow-[0_5px_0_#01D3E6]">
          {list.map((s, i) => (
            <StoreRow
              key={s.id}
              store={s}
              saved={bookmarks.includes(s.id)}
              menuOpen={menuFor === s.id}
              onMenu={(open) => setMenuFor(open ? s.id : null)}
              openUp={i >= list.length - 2 && list.length > 2}
            />
          ))}
        </div>
      )}
    </>
  );
}
