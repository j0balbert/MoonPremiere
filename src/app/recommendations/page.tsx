"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Loader2, Search, Sparkles } from "lucide-react";
import { useWatchlist } from "@/context/WatchlistContext";
import { getLanguageLabel } from "@/lib/constants";
import type { Genre, MovieSummary, RecommendationsResponse } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { SetupBanner } from "@/components/SetupBanner";

export default function RecommendationsPage() {
  const { items, hydrated } = useWatchlist();
  const [results, setResults] = useState<MovieSummary[]>([]);
  const [topGenres, setTopGenres] = useState<Genre[]>([]);
  const [topLanguages, setTopLanguages] = useState<string[]>([]);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  // Derive weighted genre & language taste profile from browser watchlist
  const profile = useMemo(() => {
    const genreScores = new Map<number, number>();
    const langScores = new Map<string, number>();

    for (const item of items) {
      const weight = item.watched ? 2 : 1;
      for (const gId of item.genreIds ?? []) {
        genreScores.set(gId, (genreScores.get(gId) ?? 0) + weight);
      }
      if (item.originalLanguage) {
        langScores.set(
          item.originalLanguage,
          (langScores.get(item.originalLanguage) ?? 0) + weight
        );
      }
    }

    const sortedGenres = Array.from(genreScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);

    const sortedLangs = Array.from(langScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([code]) => code);

    const excludeIds = items.map((i) => i.id);
    const seedIds = [...items]
      .sort((a, b) => (b.watched ? 1 : 0) - (a.watched ? 1 : 0) || b.addedAt - a.addedAt)
      .slice(0, 2)
      .map((i) => i.id);

    return {
      genreIds: sortedGenres,
      languages: sortedLangs,
      excludeIds,
      seedIds,
      fingerprint: JSON.stringify({ sortedGenres, sortedLangs, excludeIds }),
    };
  }, [items]);

  useEffect(() => {
    if (!hydrated || items.length === 0) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(undefined);

    fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        genreIds: profile.genreIds,
        languages: profile.languages,
        excludeIds: profile.excludeIds,
        seedIds: profile.seedIds,
      }),
      signal: controller.signal,
    })
      .then((res) => res.json() as Promise<RecommendationsResponse>)
      .then((data) => {
        setConfigured(data.configured);
        setError(data.error);
        setResults(data.results ?? []);
        setTopGenres(data.topGenres ?? []);
        setTopLanguages(data.topLanguages ?? []);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setError("Could not load recommendations right now.");
        }
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [hydrated, items.length, profile]);

  if (!configured) {
    return <SetupBanner />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          <Sparkles className="h-7 w-7 text-accent" />
          Picked <span className="text-accent">For You</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Personalized movie suggestions built from the genres and languages in
          your browser watchlist (watched movies count double).
        </p>

        {(topGenres.length > 0 || topLanguages.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {topLanguages.map((code) => (
              <span
                key={code}
                className="rounded-full border border-accent/50 bg-accent/15 px-3 py-1 text-xs font-semibold text-accent-bright"
              >
                {getLanguageLabel(code)}
              </span>
            ))}
            {topGenres.map((genre) => (
              <span
                key={genre.id}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-200"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {!hydrated ? (
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          Reading your watchlist...
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel mx-auto my-8 max-w-xl rounded-3xl p-8 text-center sm:p-12">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/40 bg-accent/15 text-accent">
            <Compass className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Add a few movies to unlock picks
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Save at least one movie to your watchlist — MoonPremiere will analyze
            your favourite genres and languages to suggest fresh films you
            haven&apos;t added yet.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-accent hover:bg-accent-bright transition-all"
            >
              <Search className="h-4 w-4" />
              Explore Movies
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-accent/60 hover:text-white transition-all"
            >
              Go to Home
            </Link>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">
          {error}
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-2xl bg-white/[0.05]"
            />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-zinc-400">
          No new recommendations matched your current watchlist profile yet. Try
          adding a movie in another genre!
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {results.map((movie) => (
            <MovieCard key={movie.id} movie={movie} dateMode="auto" />
          ))}
        </div>
      )}
    </div>
  );
}
