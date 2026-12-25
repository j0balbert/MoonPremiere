"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, Calendar, Info, Star, Tv } from "lucide-react";
import { useWatchlist } from "@/context/WatchlistContext";
import { getLanguageLabel, getTmdbImageUrl } from "@/lib/constants";
import { formatReleaseDate } from "@/lib/dates";
import type { MovieSummary } from "@/lib/types";

export function HeroSpotlight({ movie }: { movie: MovieSummary }) {
  const { isInWatchlist, toggleWatchlist, hydrated } = useWatchlist();
  const saved = hydrated && isInWatchlist(movie.id);
  const backdrop = getTmdbImageUrl(movie.backdropPath || movie.posterPath, "w1280");
  const firstProvider = movie.providersIN?.[0] ?? null;

  return (
    <section className="relative mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-surface shadow-2xl">
        {/* Backdrop image */}
        <div className="relative h-[390px] sm:h-[460px] lg:h-[520px] w-full">
          {backdrop ? (
            <Image
              src={backdrop}
              alt={movie.title}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-top"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-zinc-900 to-black" />
          )}

          {/* Cinematic dark scrims */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#040406] via-[#040406]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#040406]/95 via-[#040406]/50 to-transparent" />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-25 blur-3xl transition-colors duration-700"
            style={{ background: "rgb(var(--accent-rgb))" }}
          />
        </div>

        {/* Overlay content */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-8 lg:max-w-2xl lg:p-12"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/20 px-3 py-1 font-semibold uppercase tracking-wider text-accent-bright">
              Trending in India
            </span>
            <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-medium text-zinc-200 backdrop-blur-md">
              {getLanguageLabel(movie.originalLanguage)}
            </span>
            {movie.voteAverage > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-black/60 px-2.5 py-1 font-semibold text-amber-300 backdrop-blur-md">
                <Star className="h-3.5 w-3.5 fill-amber-300" />
                {movie.voteAverage.toFixed(1)}
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {movie.title}
          </h1>

          {movie.overview && (
            <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-relaxed text-zinc-300 sm:line-clamp-3 sm:text-base">
              {movie.overview}
            </p>
          )}

          {/* Confirmed dates row */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-300 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-accent" />
              <span className="text-zinc-400">Theatre:</span>{" "}
              <strong className="font-medium text-white">
                {formatReleaseDate(movie.theatreDateIN)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Tv className="h-4 w-4 text-accent" />
              <span className="text-zinc-400">OTT:</span>{" "}
              <strong className="font-medium text-white">
                {formatReleaseDate(movie.ottDateIN)}
              </strong>
              {firstProvider && (
                <span className="text-zinc-400">• {firstProvider.displayName}</span>
              )}
            </span>
          </div>

          {/* CTA Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/movie/${movie.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-accent transition-all hover:scale-[1.03] hover:bg-accent-bright hover:shadow-accent-lg active:scale-[0.98]"
            >
              <Info className="h-4 w-4" />
              View Details &amp; Where to Watch
            </Link>
            <button
              type="button"
              onClick={() => toggleWatchlist(movie)}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold backdrop-blur-md transition-all active:scale-[0.98] ${
                saved
                  ? "border-accent/60 bg-accent/20 text-accent-bright"
                  : "border-white/20 bg-white/10 text-white hover:border-accent/60 hover:bg-white/15"
              }`}
            >
              {saved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  In Watchlist
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  Add to Watchlist
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
