"use client";

import Link from "@/components/KlienLink";
import { useParams } from "next/navigation";
import { getArticle } from "@/data/articles";
import MooxBackground from "@/components/MooxBackground";
import BackButton from "@/components/BackButton";

export default function ArticleDetailPage() {
  const params = useParams<{ id: string }>();
  const article = getArticle(params.id);

  if (!article) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center relative isolate bg-[var(--pg)] dark:bg-[#050d26] px-6 text-center">
      <MooxBackground />
        <p className="text-lg font-semibold text-ink">Article not found</p>
        <Link
          href="/moox/device"
          className="mt-4 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Back to Device
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-full relative isolate bg-[var(--pg)] dark:bg-[#050d26] pb-16">
      <MooxBackground />
      {/* cover */}
      <div className={`relative flex aspect-square w-full items-end bg-gradient-to-br ${article.tint} px-5 pb-5`}>
        {article.image && (
          <img src={article.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/30" />
        <BackButton fallback="/moox/device" className="absolute left-5 top-12" />
        {/* share button hidden for now */}
        <span className="relative rounded-full bg-white/25 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white backdrop-blur">
          {article.category}
        </span>
      </div>

      <div className="px-5 pt-5">
        <h1 className="text-2xl font-bold leading-snug text-ink">{article.title}</h1>
        <p className="mt-1 text-sm text-ink/45">{article.readTime}</p>

        <div className="mt-5 space-y-4">
          {article.body.map((p, i) => (
            <p key={i} className="text-base leading-relaxed text-ink/75">
              {p}
            </p>
          ))}
        </div>
      </div>
    </main>
  );
}
