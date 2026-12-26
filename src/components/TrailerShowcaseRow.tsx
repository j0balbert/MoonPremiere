"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { getLanguageLabel, getTmdbImageUrl } from "@/lib/constants";
import type { MovieTrailer, TrailerShowcaseItem } from "@/lib/types";
import { TrailerModal } from "./TrailerModal";

export function TrailerShowcaseRow({
  items,
}: {
  items: TrailerShowcaseItem[];
}) {
  const [activeTrailer, setActiveTrailer] = useState<MovieTrailer | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="h-5 w-1 rounded-full bg-accent" aria-hidden="true" />
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            Latest Trailers
          </h2>
          <p className="text-xs text-zinc-400 sm:text-sm">
            Official YouTube trailers &amp; teasers fetched live from TMDB.
          </p>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {items.map((item) => {
          const thumb = getTmdbImageUrl(
            item.backdropPath || item.posterPath,
            "w780"
          );
          return (
            <div
              key={`${item.movieId}-${item.trailer.key}`}
              className="group w-[265px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/[0.08] bg-surface transition-colors hover:border-accent/45 sm:w-[310px]"
            >
              <button
                type="button"
                onClick={() => setActiveTrailer(item.trailer)}
                aria-label={`Play trailer for ${item.movieTitle}`}
                className="relative block aspect-video w-full overflow-hidden bg-zinc-900"
              >
                {thumb && (
                  <Image
                    src={thumb}
                    alt={item.movieTitle}
                    fill
                    sizes="310px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
                <span className="absolute bottom-2 left-2.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-200">
                  {item.trailer.type}
                </span>
              </button>
              <div className="flex items-center justify-between gap-2 p-3">
                <Link
                  href={`/movie/${item.movieId}`}
                  className="min-w-0 flex-1"
                >
                  <p className="truncate text-sm font-semibold text-white group-hover:text-accent-bright">
                    {item.movieTitle}
                  </p>
                  <p className="truncate text-[11px] text-zinc-400">
                    {getLanguageLabel(item.originalLanguage)} • {item.trailer.name}
                  </p>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <TrailerModal
        trailer={activeTrailer}
        open={Boolean(activeTrailer)}
        onClose={() => setActiveTrailer(null)}
      />
    </section>
  );
}
