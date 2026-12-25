"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, CheckCircle2, Play } from "lucide-react";
import { useWatchlist } from "@/context/WatchlistContext";
import type { MovieSummary, MovieTrailer } from "@/lib/types";
import { TrailerModal } from "./TrailerModal";

interface MovieDetailActionsProps {
  movie: MovieSummary;
  trailer: MovieTrailer | null;
}

export function MovieDetailActions({ movie, trailer }: MovieDetailActionsProps) {
  const { isInWatchlist, isWatched, toggleWatchlist, toggleWatched, hydrated } =
    useWatchlist();
  const [trailerOpen, setTrailerOpen] = useState(false);

  const saved = hydrated && isInWatchlist(movie.id);
  const watched = hydrated && isWatched(movie.id);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        {trailer ? (
          <button
            type="button"
            onClick={() => setTrailerOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-accent transition-all hover:scale-[1.03] hover:bg-accent-bright hover:shadow-accent-lg active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" />
            Watch Trailer
          </button>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-zinc-400">
            Trailer not announced
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWatchlist(movie)}
          className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
            saved
              ? "border-accent/60 bg-accent/20 text-accent-bright"
              : "border-white/15 bg-white/5 text-white hover:border-accent/60 hover:bg-white/10"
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

        <button
          type="button"
          onClick={() => toggleWatched(movie.id, movie)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
            watched
              ? "border-accent bg-accent/90 text-white shadow-accent-sm"
              : "border-white/15 bg-white/5 text-zinc-200 hover:border-accent/60 hover:text-white"
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {watched ? "Watched" : "Mark as Watched"}
        </button>
      </div>

      <TrailerModal
        trailer={trailer}
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />
    </>
  );
}
