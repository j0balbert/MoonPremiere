"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useWatchlist } from "@/context/WatchlistContext";
import type { MovieSummary, RecommendationsResponse } from "@/lib/types";
import { MovieRow } from "./MovieRow";

export function HomeRecommendationsRow() {
  const { items, hydrated } = useWatchlist();
  const [picks, setPicks] = useState<MovieSummary[]>([]);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    const genreCounts = new Map<number, number>();
    const langCounts = new Map<string, number>();
    for (const m of items) {
      const w = m.watched ? 2 : 1;
      for (const g of m.genreIds ?? []) genreCounts.set(g, (genreCounts.get(g) ?? 0) + w);
      langCounts.set(m.originalLanguage, (langCounts.get(m.originalLanguage) ?? 0) + w);
    }
    const genreIds = Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);
    const languages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([code]) => code);

    const controller = new AbortController();
    fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        genreIds,
        languages,
        excludeIds: items.map((i) => i.id),
        seedIds: items.slice(0, 2).map((i) => i.id),
      }),
      signal: controller.signal,
    })
      .then((r) => r.json() as Promise<RecommendationsResponse>)
      .then((data) => {
        if (data.results?.length) setPicks(data.results.slice(0, 10));
      })
      .catch(() => {});

    return () => controller.abort();
  }, [hydrated, items]);

  if (!hydrated || items.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="cinema-card flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Sparkles className="h-4 w-4 text-accent" />
              Personalized Recommendations
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Save movies to your watchlist to unlock picks tailored to your
              favorite genres and languages.
            </p>
          </div>
          <Link
            href="/movies"
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/15 px-4 py-2 text-xs font-semibold text-accent-bright transition-colors hover:bg-accent hover:text-white"
          >
            Browse Movies
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    );
  }

  if (picks.length === 0) return null;

  return (
    <MovieRow
      id="recommendations"
      title="Picked For You"
      subtitle="Personalized recommendations based on your watchlist genres & languages."
      movies={picks}
      dateMode="auto"
    />
  );
}
