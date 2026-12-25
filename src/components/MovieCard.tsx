"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, CheckCircle2, Star } from "lucide-react";
import { useWatchlist } from "@/context/WatchlistContext";
import { getLanguageLabel, getTmdbImageUrl } from "@/lib/constants";
import { formatReleaseDate, getReleaseYear } from "@/lib/dates";
import type { MovieSummary } from "@/lib/types";

interface MovieCardProps {
  movie: MovieSummary;
  dateMode?: "theatre" | "ott" | "auto";
  className?: string;
}

export function MovieCard({
  movie,
  dateMode = "auto",
  className = "",
}: MovieCardProps) {
  const { isInWatchlist, isWatched, toggleWatchlist, toggleWatched, hydrated } =
    useWatchlist();

  const saved = hydrated && isInWatchlist(movie.id);
  const watched = hydrated && isWatched(movie.id);
  const poster = getTmdbImageUrl(movie.posterPath, "w342");

  const streamingProvider =
    movie.providersIN?.find((p) => p.type === "flatrate") ??
    movie.providersIN?.find((p) => p.type === "free" || p.type === "ads") ??
    movie.providersIN?.[0] ??
    null;

  let badgeLabel = "";
  let badgeDate = "";
  if (dateMode === "ott") {
    badgeLabel = "OTT";
    badgeDate = movie.ottDateIN ? formatReleaseDate(movie.ottDateIN) : "Not announced";
  } else if (dateMode === "theatre") {
    badgeLabel = "Theatre";
    badgeDate = movie.theatreDateIN
      ? formatReleaseDate(movie.theatreDateIN)
      : movie.releaseDate
        ? formatReleaseDate(movie.releaseDate)
        : "Not announced";
  } else if (movie.ottDateIN) {
    badgeLabel = "OTT";
    badgeDate = formatReleaseDate(movie.ottDateIN);
  } else if (movie.theatreDateIN) {
    badgeLabel = "Theatre";
    badgeDate = formatReleaseDate(movie.theatreDateIN);
  } else {
    badgeLabel = getReleaseYear(movie.releaseDate);
  }

  return (
    <motion.article
      whileHover={{ y: -6, scale: 1.018 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/90 accent-glow-hover will-change-transform ${className}`}
    >
      <Link href={`/movie/${movie.id}`} className="relative block aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        {poster ? (
          <Image
            src={poster}
            alt={movie.title}
            fill
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 28vw, 220px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-black p-4 text-center">
            <span className="font-display text-sm font-semibold text-zinc-400 line-clamp-3">
              {movie.title}
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-widest text-zinc-600">
              No poster
            </span>
          </div>
        )}

        {/* Bottom gradient vignette */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

        {/* Language & Rating pills */}
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <span className="rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-100 backdrop-blur-md">
            {getLanguageLabel(movie.originalLanguage)}
          </span>
        </div>

        {movie.voteAverage > 0 && (
          <div className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
            <Star className="h-3 w-3 fill-amber-300" />
            {movie.voteAverage.toFixed(1)}
          </div>
        )}

        {/* Streaming platform badge on poster bottom */}
        {streamingProvider && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-white/15 bg-black/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
              {streamingProvider.logoPath && (
                <Image
                  src={getTmdbImageUrl(streamingProvider.logoPath, "w185")!}
                  alt=""
                  width={14}
                  height={14}
                  className="h-3.5 w-3.5 rounded-sm object-cover"
                />
              )}
              <span className="truncate">{streamingProvider.displayName}</span>
            </span>
          </div>
        )}

        {watched && (
          <span
            title="Watched"
            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white shadow-accent-sm"
          >
            <CheckCircle2 className="h-3 w-3" />
            Watched
          </span>
        )}
      </Link>

      {/* Card info & quick actions */}
      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
        <Link href={`/movie/${movie.id}`} className="block min-w-0">
          <h3 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-accent-bright">
            {movie.title}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-zinc-400">
            {badgeDate ? (
              <>
                <span className="text-zinc-500">{badgeLabel}:</span> {badgeDate}
              </>
            ) : (
              badgeLabel
            )}
          </p>
        </Link>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWatchlist(movie);
            }}
            aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-all ${
              saved
                ? "border-accent/60 bg-accent/15 text-accent-bright"
                : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50 hover:text-white"
            }`}
          >
            {saved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" />
                Watchlist
              </>
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWatched(movie.id, movie);
            }}
            title={watched ? "Mark as unwatched" : "Mark as watched"}
            aria-label={
              watched
                ? `Mark ${movie.title} as unwatched`
                : `Mark ${movie.title} as watched`
            }
            className={`inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg border transition-all ${
              watched
                ? "border-accent bg-accent text-white shadow-accent-sm"
                : "border-white/10 bg-white/[0.04] text-zinc-400 hover:border-accent/50 hover:text-white"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
