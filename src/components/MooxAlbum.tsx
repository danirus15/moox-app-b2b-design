"use client";

/* Shared Moox album pieces: demo data, filter pill, media grid, viewer and confirm sheet.
   Used by the dashboard album preview (/moox/device) and the full album page (/moox/album). */

import { useRef } from "react";
import { ChevronLeftIcon, ChevronRightIcon, MicIcon, PlayIcon, XIcon } from "@/components/icons";

export type Kind = "photo" | "video" | "audio";
export type MediaFile = { id: string; kind: Kind; dur?: string; src: string; video?: string; audio?: string };
export type Group = { label: string; files: MediaFile[] };

export const groups: Group[] = [
  {
    label: "Hari ini",
    files: [
      { id: "t1", kind: "video", dur: "0:38", src: "/img/album/ugc-1.webp", video: "/video/video1.mp4" },
      { id: "t2", kind: "photo", src: "/img/album/ugc-2.webp" },
      { id: "t3", kind: "audio", dur: "0:45", src: "/img/album/ugc-3.webp", audio: "/audio/audio1.mp3" },
    ],
  },
  {
    label: "01-05-2026",
    files: [
      { id: "d1", kind: "photo", src: "/img/album/ugc-4.webp" },
      { id: "d2", kind: "audio", dur: "1:12", src: "/img/album/ugc-5.webp", audio: "/audio/audio1.mp3" },
      { id: "d3", kind: "video", dur: "0:03", src: "/img/album/ugc-6.webp", video: "/video/video1.mp4" },
      { id: "d4", kind: "video", dur: "0:32", src: "/img/album/ugc-7.webp" },
      { id: "d5", kind: "video", dur: "1:00", src: "/img/album/ugc-1.webp" },
    ],
  },
];

export const filters: { label: string; kind: Kind | "all" }[] = [
  { label: "All", kind: "all" },
  { label: "Photos", kind: "photo" },
  { label: "Videos", kind: "video" },
  { label: "Audios", kind: "audio" },
];

export type Filter = Kind | "all";
export type FlatFile = MediaFile & { group: string };

/** Apply a kind filter and drop empty groups. */
export function filterGroups(gs: Group[], active: Filter): Group[] {
  return gs
    .map((g) => ({ ...g, files: active === "all" ? g.files : g.files.filter((f) => f.kind === active) }))
    .filter((g) => g.files.length > 0);
}

/** Flat list of visible media (for the swipeable viewer). */
export function flatten(gs: Group[]): FlatFile[] {
  return gs.flatMap((g) => g.files.map((f) => ({ ...f, group: g.label })));
}

export const pillShadow = "shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)]";

/** All / Photos / Videos / Audios in one white capsule. */
export function AlbumFilters({
  active,
  onChange,
  size = "md",
}: {
  active: Filter;
  onChange: (f: Filter) => void;
  /** "lg" for the full Album page, "md" for the dashboard preview. */
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <div className={`inline-flex w-fit items-center gap-0.5 rounded-full bg-white ${lg ? "p-1.5" : "p-1"} ${pillShadow} dark:bg-white/10`}>
      {filters.map((f) => (
        <button
          key={f.label}
          type="button"
          onClick={() => onChange(f.kind)}
          className={`rounded-full font-medium transition-colors ${lg ? "px-5 py-2.5 text-sm" : "px-3 py-1.5 text-xs"} ${
            active === f.kind
              ? "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] font-semibold text-white"
              : "text-ink/60 hover:text-ink"
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

/** Date-grouped media grid. In select mode tiles show a check badge. */
export function AlbumGrid({
  groups,
  onTap,
  selectMode = false,
  selected,
}: {
  groups: Group[];
  onTap: (f: MediaFile) => void;
  selectMode?: boolean;
  selected?: Set<string>;
}) {
  return (
    <>
      {groups.map((g) => (
        <div key={g.label} className="mt-5">
          <p className="px-5 text-sm font-semibold text-ink">
            {g.label} ({g.files.length} file)
          </p>
          <div className="mt-3 grid grid-cols-3 gap-1.5 px-5">
            {g.files.map((f) => {
              const isSel = selected?.has(f.id) ?? false;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onTap(f)}
                  className={`relative aspect-square overflow-hidden rounded-xl ${f.kind === "audio" ? "bg-gradient-to-br from-[#d4f5e9] to-[#a8e6cf] dark:from-[#1a3d2e] dark:to-[#0f2a1e]" : "bg-black/5"}`}
                >
                  {f.kind !== "audio" && (
                    <img
                      src={f.src}
                      alt=""
                      className={`absolute inset-0 h-full w-full object-cover transition-transform ${
                        selectMode && isSel ? "scale-90" : ""
                      }`}
                    />
                  )}
                  {f.kind === "video" && (
                    <span className="absolute inset-0 m-auto flex h-9 w-9 items-center justify-center">
                      <PlayIcon className="h-7 w-7 text-white/90 drop-shadow" />
                    </span>
                  )}
                  {f.kind === "audio" && (
                    <span className="absolute inset-0 m-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/10 dark:bg-white/10">
                      <MicIcon className="h-5 w-5 text-ink/60" />
                    </span>
                  )}
                  {f.dur && (
                    <span className="absolute bottom-1.5 right-1.5 text-xs font-semibold text-white drop-shadow">
                      {f.dur}
                    </span>
                  )}
                  {selectMode && (
                    <span
                      className={`absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                        isSel
                          ? "border-[var(--acc)] bg-[var(--acc)] text-white"
                          : "border-white/90 bg-black/20"
                      }`}
                    >
                      {isSel && (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}

/** Empty album illustration. */
export function AlbumEmpty() {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center">
      <img src="/img/empty-album.svg" alt="" className="h-28 w-auto" />
      <h3 className="mt-5 text-2xl font-semibold text-ink">
        It&rsquo;s a bit quiet in here...
      </h3>
      <p className="mt-2 max-w-[18rem] text-lg font-medium text-ink/70">
        Start take a picture, recording video or audio with MOOX and
        import here
      </p>
    </div>
  );
}

/** Full-screen media viewer: swipe or use the arrows to move. */
export function MediaViewer({
  flat,
  viewer,
  onChange,
  onClose,
}: {
  flat: FlatFile[];
  viewer: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const touchX = useRef<number | null>(null);
  const go = (dir: number) => onChange(Math.min(flat.length - 1, Math.max(0, viewer + dir)));
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <>
      {flat[viewer] && (
        <div
          className="absolute inset-0 z-50 flex flex-col bg-black/95"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="flex items-center justify-between px-4 pb-3 pt-12 text-white">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"
            >
              <XIcon className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium">
              {viewer + 1} / {flat.length}
            </span>
            <button
              type="button"
              aria-label="Share"
              onClick={() => navigator.share?.({ title: flat[viewer].kind, url: window.location.href })}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
              </svg>
            </button>
          </div>
      
          <div className="relative flex-1 overflow-hidden">
            <div
              className="flex h-full transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${viewer * 100}%)` }}
            >
              {flat.map((f) => (
                <div
                  key={f.id}
                  className="flex h-full w-full shrink-0 flex-col items-center justify-center px-6"
                >
                  {f.video ? (
                    <video
                      src={f.video}
                      controls
                      playsInline
                      className="max-h-full w-full rounded-2xl bg-black object-contain shadow-2xl"
                    />
                  ) : f.audio ? (
                    <div className="flex w-full max-w-sm flex-col items-center gap-6">
                      <div className="flex h-40 w-40 items-center justify-center rounded-full bg-white/10">
                        <MicIcon className="h-16 w-16 text-white/80" />
                      </div>
                      {f.dur && (
                        <span className="text-sm font-semibold text-white/60">{f.dur}</span>
                      )}
                      <audio
                        src={f.audio}
                        controls
                        className="w-full rounded-xl"
                      />
                    </div>
                  ) : (
                    <img
                      src={f.src}
                      alt=""
                      className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                    />
                  )}
                  <p className="mt-4 text-sm text-white/70">{f.group}</p>
                </div>
              ))}
            </div>
      
            {viewer > 0 && (
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur"
              >
                <ChevronLeftIcon className="h-6 w-6" />
              </button>
            )}
            {viewer < flat.length - 1 && (
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur"
              >
                <ChevronRightIcon className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function AlbumConfirmSheet({
  kind,
  count,
  onClose,
  onConfirm,
}: {
  kind: "delete" | "save";
  count: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const destructive = kind === "delete";
  return (
    <div className="absolute inset-0 z-50 flex items-end p-2">
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />
      <div className="animate-sheet-up relative w-full overflow-hidden rounded-[2.5rem] bg-card px-6 pb-8 pt-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-ink dark:bg-white/10"
        >
          <XIcon className="h-5 w-5" />
        </button>

        <div className="mt-4 flex justify-center">
          <span
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              destructive ? "bg-[#e03030]/10 text-[#e03030]" : "bg-[var(--acc)]/10 text-[var(--acc)]"
            }`}
          >
            {destructive ? (
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6M14 11v6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
              </svg>
            )}
          </span>
        </div>

        <h2 className="mt-5 text-center text-xl font-semibold text-ink">
          {destructive ? "Delete items?" : "Save to gallery?"}
        </h2>
        <p className="mx-auto mt-2 max-w-[22rem] text-center text-base font-medium text-ink/65">
          {destructive
            ? `${count} item${count > 1 ? "s" : ""} will be removed from the album. This action cannot be undone.`
            : `${count} item${count > 1 ? "s" : ""} will be saved to your phone gallery.`}
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full rounded-full py-4 text-lg font-semibold text-white shadow-lg ${
              destructive ? "bg-[#e03030]" : "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)]"
            }`}
          >
            {destructive ? "Delete" : "Save"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full py-4 text-md font-semibold text-ink/70"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
