"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Compass,
  Search,
  Trash2,
} from "lucide-react";
import { useWatchlist } from "@/context/WatchlistContext";
import { getLanguageLabel } from "@/lib/constants";
import type { MovieSummary } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";

type FilterTab = "all" | "to_watch" | "watched";

export default function WatchlistPage() {
  const { items, hydrated, clearWatchlist } = useWatchlist();
  const [tab, setTab] = useState<FilterTab>("all");

  const watchedCount = useMemo(
    () => items.filter((item) => item.watched).length,
    [items]
  );

  const topLanguage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(
        item.originalLanguage,
        (counts.get(item.originalLanguage) ?? 0) + 1
      );
    }
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] ? getLanguageLabel(sorted[0][0]) : null;
  }, [items]);

  const filtered = useMemo(() => {
    if (tab === "watched") return items.filter((i) => i.watched);
    if (tab === "to_watch") return items.filter((i) => !i.watched);
    return items;
  }, [items, tab]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-white/[0.06]" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[2/3] animate-pulse rounded-2xl bg-white/[0.05]"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <Bookmark className="h-7 w-7 text-accent" />
            My <span className="text-accent">Watchlist</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Saved directly in your browser. Mark films as watched to refine your
            recommendations.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/recommendations"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-accent-sm transition-all hover:bg-accent-bright"
            >
              <Compass className="h-3.5 w-3.5" />
              Get Recommendations
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Clear your entire watchlist?")) {
                  clearWatchlist();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-red-400/50 hover:text-red-300 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Stats Strip */}
      {items.length > 0 && (
        <div className="mb-6 grid grid-cols-3 gap-3 sm:max-w-lg">
          <div className="glass-panel rounded-2xl p-3.5 text-center">
            <p className="font-display text-2xl font-bold text-white">
              {items.length}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-zinc-400">
              Saved
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-3.5 text-center">
            <p className="font-display text-2xl font-bold text-accent">
              {watchedCount}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-zinc-400">
              Watched
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-3.5 text-center">
            <p className="truncate font-display text-lg font-bold text-white sm:text-xl">
              {topLanguage ?? "—"}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-zinc-400">
              Top Lang
            </p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      {items.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: `All (${items.length})` },
              {
                id: "to_watch",
                label: `To Watch (${items.length - watchedCount})`,
              },
              { id: "watched", label: `Watched (${watchedCount})` },
            ] as Array<{ id: FilterTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === t.id
                  ? "border-accent bg-accent text-white shadow-accent-sm"
                  : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* List or Empty State */}
      {items.length === 0 ? (
        <div className="glass-panel mx-auto my-8 max-w-xl rounded-3xl p-8 text-center sm:p-12">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/40 bg-accent/15 text-accent">
            <Bookmark className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Your watchlist is empty
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Save Malayalam, Tamil, Hindi, or English movies to track what to
            watch next and unlock personalized recommendations.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-accent hover:bg-accent-bright transition-all"
            >
              <Search className="h-4 w-4" />
              Browse Movies
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-accent/60 hover:text-white transition-all"
            >
              Back to Home
            </Link>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-zinc-400">
          <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-zinc-500" />
          {tab === "watched"
            ? "You haven't marked any movies as watched yet."
            : "Every movie in your watchlist is marked as watched!"}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {filtered.map((item) => {
            const summary: MovieSummary = {
              id: item.id,
              title: item.title,
              originalTitle: item.title,
              overview: "",
              posterPath: item.posterPath,
              backdropPath: item.backdropPath,
              releaseDate: item.releaseDate,
              originalLanguage: item.originalLanguage,
              genreIds: item.genreIds,
              voteAverage: item.voteAverage,
              voteCount: 0,
              popularity: 0,
            };
            return <MovieCard key={item.id} movie={summary} dateMode="auto" />;
          })}
        </div>
      )}
    </div>
  );
}
