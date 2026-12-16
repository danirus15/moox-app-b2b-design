"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import MooxBackground, { mooxPageBg } from "@/components/MooxBackground";
import {
  AlbumConfirmSheet,
  AlbumEmpty,
  AlbumFilters,
  AlbumGrid,
  MediaViewer,
  filterGroups,
  flatten,
  groups,
  pillShadow,
  type Filter,
} from "@/components/MooxAlbum";
import { XIcon } from "@/components/icons";
import BackButton from "@/components/BackButton";

function MooxAlbumPage() {
  const emptyAlbum = useSearchParams().get("album") === "empty";
  const [albumGroups, setAlbumGroups] = useState(groups);
  const [active, setActive] = useState<Filter>("all");
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<"delete" | "save" | null>(null);
  const [viewer, setViewer] = useState<number | null>(null);

  const source = emptyAlbum ? [] : albumGroups;
  const visible = filterGroups(source, active);
  const flat = flatten(visible);
  const total = source.reduce((n, g) => n + g.files.length, 0);

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const exitSelect = () => {
    setSelectMode(false);
    setSelected(new Set());
  };
  const confirmAction = () => {
    if (confirm === "delete") {
      setAlbumGroups((gs) =>
        gs
          .map((g) => ({ ...g, files: g.files.filter((f) => !selected.has(f.id)) }))
          .filter((g) => g.files.length > 0),
      );
    }
    // "save": the device exports to the phone gallery itself (demo)
    setConfirm(null);
    exitSelect();
  };

  const circleBtn = `flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink ${pillShadow} dark:bg-white/10`;

  return (
    <main className={`${mooxPageBg} flex h-full flex-col overflow-clip`}>
      <MooxBackground />

      {/* Header: back · title · select */}
      <header className="flex items-center justify-between px-5 pb-3 pt-12">
        {selectMode ? (
          <button type="button" onClick={exitSelect} aria-label="Cancel selection" className={circleBtn}>
            <XIcon className="h-5 w-5" />
          </button>
        ) : (
          <BackButton fallback="/moox/device" />
        )}

        <div className="text-center">
          <h1 className="text-[17px] font-semibold text-ink">
            {selectMode ? `${selected.size} selected` : "Album"}
          </h1>
          {!selectMode && <p className="text-[12px] text-ink/50">{total} files</p>}
        </div>

        <button
          type="button"
          onClick={() => (selectMode ? exitSelect() : setSelectMode(true))}
          disabled={total === 0}
          className={`h-11 rounded-full px-4 text-[13px] font-semibold disabled:opacity-40 ${
            selectMode ? "bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] text-white" : "bg-white text-ink dark:bg-white/10"
          } ${pillShadow}`}
        >
          {selectMode ? "Done" : "Select"}
        </button>
      </header>

      {/* Filters */}
      <div className="flex justify-center px-5 pb-1">
        <AlbumFilters active={active} onChange={setActive} size="lg" />
      </div>

      {/* Grid */}
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-32">
        {visible.length > 0 ? (
          <AlbumGrid
            groups={visible}
            selectMode={selectMode}
            selected={selected}
            onTap={(f) => (selectMode ? toggle(f.id) : setViewer(flat.findIndex((x) => x.id === f.id)))}
          />
        ) : source.length === 0 ? (
          <AlbumEmpty />
        ) : (
          <p className="px-5 py-14 text-center text-lg font-medium text-ink/50">No {active} yet.</p>
        )}
      </div>

      {/* Select-mode action bar */}
      <div
        className={`absolute inset-x-0 bottom-0 z-30 px-5 pb-8 transition-all duration-300 ${
          selectMode ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <div className={`flex items-center gap-1 rounded-full bg-white p-1.5 ${pillShadow} dark:bg-[#0c1a3a]`}>
          <button
            type="button"
            disabled={selected.size === 0}
            onClick={() => setConfirm("save")}
            className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-[14px] font-semibold text-ink transition hover:bg-black/5 disabled:opacity-40 dark:hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
            </svg>
            Save
          </button>
          <span className="h-6 w-px bg-ink/10" />
          <button
            type="button"
            disabled={selected.size === 0}
            onClick={() => setConfirm("delete")}
            className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-[14px] font-semibold text-[#e03030] transition hover:bg-red-50 disabled:opacity-40 dark:hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6M14 11v6" />
            </svg>
            Delete
          </button>
        </div>
      </div>

      {viewer !== null && (
        <MediaViewer flat={flat} viewer={viewer} onChange={setViewer} onClose={() => setViewer(null)} />
      )}

      {confirm && (
        <AlbumConfirmSheet
          kind={confirm}
          count={selected.size}
          onClose={() => setConfirm(null)}
          onConfirm={confirmAction}
        />
      )}
    </main>
  );
}

export default function MooxAlbumRoute() {
  return (
    <Suspense fallback={<main className={`${mooxPageBg} h-full`} />}>
      <MooxAlbumPage />
    </Suspense>
  );
}
