"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Bookmark, BookmarkCheck, CheckCircle2, Play, X } from "lucide-react";
import { useNotifications } from "@/context/NotificationsContext";
import { useWatchlist } from "@/context/WatchlistContext";
import type { MovieSummary, MovieTrailer, NotificationCategory } from "@/lib/types";
import { TrailerModal } from "./TrailerModal";

interface MovieDetailActionsProps {
  movie: MovieSummary;
  trailer: MovieTrailer | null;
}

export function MovieDetailActions({ movie, trailer }: MovieDetailActionsProps) {
  const { isInWatchlist, isWatched, toggleWatchlist, toggleWatched, hydrated } =
    useWatchlist();
  const { addReminder, hasReminderForMovie, requestBrowserPermission, permission } =
    useNotifications();

  const [trailerOpen, setTrailerOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [remType, setRemType] = useState<NotificationCategory>(
    movie.ottDateIN ? "ott" : "theatrical"
  );
  const [remDate, setRemDate] = useState(
    movie.theatreDateIN || movie.ottDateIN || movie.releaseDate || ""
  );
  const [remSaved, setRemSaved] = useState(false);

  const saved = hydrated && isInWatchlist(movie.id);
  const watched = hydrated && isWatched(movie.id);
  const hasReminder = hydrated && hasReminderForMovie(movie.id);

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (permission === "default") {
      await requestBrowserPermission();
    }
    addReminder({
      movieId: movie.id,
      movieTitle: movie.title,
      posterPath: movie.posterPath,
      type: remType,
      targetDate: remDate || null,
      note: `${movie.title} (${remType.toUpperCase()} reminder)`,
    });
    setRemSaved(true);
    window.setTimeout(() => {
      setNotifyOpen(false);
      setRemSaved(false);
    }, 850);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        {trailer ? (
          <button
            type="button"
            onClick={() => setTrailerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-bright"
          >
            <Play className="h-4 w-4 fill-current" />
            Watch Trailer
          </button>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-zinc-400">
            Trailer not announced
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWatchlist(movie)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
            saved
              ? "border-accent/55 bg-accent/20 text-accent-bright"
              : "border-white/15 bg-white/[0.04] text-white hover:border-accent/55"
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
              Watchlist
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleWatched(movie.id, movie)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
            watched
              ? "border-accent bg-accent text-white"
              : "border-white/15 bg-white/[0.04] text-zinc-200 hover:border-accent/55"
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {watched ? "Watched" : "Mark Watched"}
        </button>

        <button
          type="button"
          onClick={() => setNotifyOpen(true)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
            hasReminder
              ? "border-accent/55 bg-accent/15 text-accent-bright"
              : "border-white/15 bg-white/[0.04] text-zinc-200 hover:border-accent/55"
          }`}
        >
          <Bell className="h-4 w-4" />
          {hasReminder ? "Alert Set" : "Notify Me"}
        </button>
      </div>

      <TrailerModal
        trailer={trailer}
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />

      <AnimatePresence>
        {notifyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNotifyOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveReminder}
              className="glass-panel w-full max-w-md rounded-2xl p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Set Movie Reminder
                </h3>
                <button
                  type="button"
                  onClick={() => setNotifyOpen(false)}
                  aria-label="Close reminder dialog"
                  className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mb-4 text-xs text-zinc-400">
                Alert for <strong className="text-white">{movie.title}</strong>
              </p>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Reminder Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["theatrical", "ott", "trailer"] as NotificationCategory[]).map(
                      (t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setRemType(t)}
                          className={`rounded-lg border px-2 py-2 text-xs font-semibold capitalize transition-colors ${
                            remType === t
                              ? "border-accent bg-accent text-white"
                              : "border-white/10 bg-white/[0.04] text-zinc-300"
                          }`}
                        >
                          {t}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Target Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={remDate}
                    onChange={(e) => setRemDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-black/60 px-3 text-sm text-white outline-none focus:border-accent"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-bright transition-colors"
                >
                  {remSaved ? "Reminder Saved!" : "Save Reminder"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
