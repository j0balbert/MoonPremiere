"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, Bookmark, BookmarkCheck, Calendar, Timer, Tv } from "lucide-react";
import { useNotifications } from "@/context/NotificationsContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { getLanguageLabel, getTmdbImageUrl } from "@/lib/constants";
import { formatReleaseDate } from "@/lib/dates";
import type { CountdownMovie } from "@/lib/types";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function computeTimeLeft(targetDate: string): TimeLeft {
  // Release day midnight IST (UTC+05:30)
  const targetMs = new Date(`${targetDate}T00:00:00+05:30`).getTime();
  const diff = targetMs - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export function CountdownCard({
  movie,
  compact = false,
}: {
  movie: CountdownMovie;
  compact?: boolean;
}) {
  const { isInWatchlist, toggleWatchlist, hydrated } = useWatchlist();
  const { addReminder, hasReminderForMovie } = useNotifications();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(computeTimeLeft(movie.targetDate));
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(movie.targetDate));
    }, 1000);
    return () => window.clearInterval(id);
  }, [movie.targetDate]);

  const saved = hydrated && isInWatchlist(movie.id);
  const reminded = hydrated && hasReminderForMovie(movie.id);
  const poster = getTmdbImageUrl(movie.posterPath, "w342");
  const backdrop = getTmdbImageUrl(movie.backdropPath || movie.posterPath, "w780");

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-surface transition-colors hover:border-accent/45">
      {backdrop && !compact && (
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <Image
            src={backdrop}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090f] via-[#08090f]/85 to-[#08090f]/60" />
        </div>
      )}

      <div
        className={`relative flex ${
          compact ? "flex-col gap-4 p-4" : "flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6"
        }`}
      >
        <div className="flex items-center gap-4">
          <Link
            href={`/movie/${movie.id}`}
            className={`relative shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 ${
              compact ? "h-24 w-16" : "h-32 w-[88px] sm:h-36 sm:w-24"
            }`}
          >
            {poster ? (
              <Image
                src={poster}
                alt={movie.title}
                fill
                sizes="96px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-500">
                No art
              </div>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-md border border-accent/40 bg-accent/15 px-2 py-0.5 font-semibold uppercase tracking-wide text-accent-bright">
                {movie.releaseType === "ott" ? (
                  <Tv className="h-3 w-3" />
                ) : (
                  <Calendar className="h-3 w-3" />
                )}
                {movie.releaseType === "ott" ? "OTT Premiere" : "Theatre Release"}
              </span>
              <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
                {getLanguageLabel(movie.originalLanguage)}
              </span>
            </div>
            <Link
              href={`/movie/${movie.id}`}
              className="block truncate font-display text-lg font-bold text-white transition-colors hover:text-accent-bright sm:text-xl"
            >
              {movie.title}
            </Link>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
              <Timer className="h-3.5 w-3.5 text-accent" />
              Confirmed date:{" "}
              <strong className="font-medium text-zinc-200">
                {formatReleaseDate(movie.targetDate)}
              </strong>
            </p>
          </div>
        </div>

        <div className={`flex flex-col gap-3 ${compact ? "" : "sm:ml-auto sm:items-end"}`}>
          {/* Live Ticker */}
          <div className="grid grid-cols-4 gap-2 text-center" aria-live="polite">
            {[
              { label: "Days", value: timeLeft ? pad(timeLeft.days) : "--" },
              { label: "Hrs", value: timeLeft ? pad(timeLeft.hours) : "--" },
              { label: "Min", value: timeLeft ? pad(timeLeft.minutes) : "--" },
              { label: "Sec", value: timeLeft ? pad(timeLeft.seconds) : "--" },
            ].map((unit) => (
              <div
                key={unit.label}
                className="min-w-[54px] rounded-xl border border-white/10 bg-black/60 px-2 py-2 backdrop-blur-sm"
              >
                <p className="font-display text-lg font-bold tabular-nums text-white sm:text-xl">
                  {unit.value}
                </p>
                <p className="text-[9px] font-medium uppercase tracking-widest text-zinc-500">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWatchlist(movie)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                saved
                  ? "border-accent/50 bg-accent/15 text-accent-bright"
                  : "border-white/12 bg-white/[0.04] text-zinc-200 hover:border-accent/50"
              }`}
            >
              {saved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5" /> Saved
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" /> Watchlist
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                addReminder({
                  movieId: movie.id,
                  movieTitle: movie.title,
                  posterPath: movie.posterPath,
                  type: movie.releaseType === "ott" ? "ott" : "theatrical",
                  targetDate: movie.targetDate,
                  note: `${movie.title} ${
                    movie.releaseType === "ott"
                      ? "is scheduled on OTT"
                      : "releases in theatres"
                  }!`,
                })
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                reminded
                  ? "border-accent bg-accent text-white"
                  : "border-white/12 bg-white/[0.04] text-zinc-200 hover:border-accent/50"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              {reminded ? "Alert Set" : "Notify Me"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
