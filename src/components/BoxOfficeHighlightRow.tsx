import Image from "next/image";
import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import {
  estimateInrCroreFromUsd,
  formatUSD,
  getLanguageLabel,
  getTmdbImageUrl,
} from "@/lib/constants";
import type { MovieSummary } from "@/lib/types";

export function BoxOfficeHighlightRow({
  movies,
}: {
  movies: MovieSummary[];
}) {
  if (movies.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1 rounded-full bg-accent" aria-hidden="true" />
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              <TrendingUp className="h-5 w-5 text-accent" />
              Box Office Highlights
            </h2>
            <p className="text-xs text-zinc-400 sm:text-sm">
              Reported worldwide gross from TMDB (INR shown as exchange-rate estimate).
            </p>
          </div>
        </div>
        <Link
          href="/box-office"
          className="hidden items-center gap-1 text-xs font-semibold text-accent-bright hover:underline sm:inline-flex"
        >
          Full Tracker
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {movies.map((m, idx) => {
          const poster = getTmdbImageUrl(m.posterPath, "w185");
          const inrEst = estimateInrCroreFromUsd(m.revenue);
          return (
            <Link
              key={m.id}
              href={`/movie/${m.id}`}
              className="cinema-card accent-glow-hover flex items-center gap-3.5 rounded-xl p-3"
            >
              <span className="w-6 shrink-0 text-center font-display text-lg font-bold text-zinc-500">
                #{idx + 1}
              </span>
              <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                {poster && (
                  <Image
                    src={poster}
                    alt={m.title}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {m.title}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {getLanguageLabel(m.originalLanguage)}
                </p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-base font-bold text-accent-bright">
                    {formatUSD(m.revenue)}
                  </span>
                  {inrEst && (
                    <span className="text-[10px] text-zinc-500">
                      {inrEst} est.
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
