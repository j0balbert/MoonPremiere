"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import {
  FALLBACK_GENRES,
  INDIA_OTT_PLATFORMS,
  SUPPORTED_LANGUAGES,
  getYearOptions,
} from "@/lib/constants";
import type { Genre, MovieSummary, SearchResponse } from "@/lib/types";
import { MovieCard } from "./MovieCard";
import { SetupBanner } from "./SetupBanner";

export function SearchClient({ initialGenres }: { initialGenres: Genre[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [language, setLanguage] = useState(searchParams.get("language") ?? "");
  const [genre, setGenre] = useState(searchParams.get("genre") ?? "");
  const [platform, setPlatform] = useState(searchParams.get("platform") ?? "");
  const [year, setYear] = useState(searchParams.get("year") ?? "");
  const [page, setPage] = useState(1);

  const [genres, setGenres] = useState<Genre[]>(
    initialGenres.length ? initialGenres : FALLBACK_GENRES
  );
  const [results, setResults] = useState<MovieSummary[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [filtersOpen, setFiltersOpen] = useState(true);

  const years = useMemo(() => getYearOptions(), []);

  // Sync if user navigates via Navbar / Hero quick links to /search?...
  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setLanguage(searchParams.get("language") ?? "");
    setGenre(searchParams.get("genre") ?? "");
    setPlatform(searchParams.get("platform") ?? "");
    setYear(searchParams.get("year") ?? "");
    setPage(1);
  }, [searchParams]);

  // Ensure genre list stays fresh if SSR passed fallback
  useEffect(() => {
    if (initialGenres.length > 0) return;
    fetch("/api/genres")
      .then((r) => r.json())
      .then((data: { genres?: Genre[] }) => {
        if (data.genres?.length) setGenres(data.genres);
      })
      .catch(() => {});
  }, [initialGenres.length]);

  const updateUrl = useCallback(
    (next: {
      q: string;
      language: string;
      genre: string;
      platform: string;
      year: string;
    }) => {
      const sp = new URLSearchParams();
      if (next.q.trim()) sp.set("q", next.q.trim());
      if (next.language) sp.set("language", next.language);
      if (next.genre) sp.set("genre", next.genre);
      if (next.platform) sp.set("platform", next.platform);
      if (next.year) sp.set("year", next.year);
      const qs = sp.toString();
      router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
    },
    [router]
  );

  // Instant search/discover effect (debounced 260ms)
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(undefined);

    const timer = window.setTimeout(async () => {
      try {
        const sp = new URLSearchParams();
        if (query.trim()) sp.set("q", query.trim());
        if (language) sp.set("language", language);
        if (genre) sp.set("genre", genre);
        if (platform) sp.set("platform", platform);
        if (year) sp.set("year", year);
        sp.set("page", "1");

        const res = await fetch(`/api/search?${sp.toString()}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as SearchResponse;
        setConfigured(data.configured);
        setError(data.error);
        setResults(data.results ?? []);
        setTotalPages(data.totalPages ?? 0);
        setTotalResults(data.totalResults ?? 0);
        setPage(1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Could not fetch search results.");
        }
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, language, genre, platform, year]);

  const loadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const sp = new URLSearchParams();
      if (query.trim()) sp.set("q", query.trim());
      if (language) sp.set("language", language);
      if (genre) sp.set("genre", genre);
      if (platform) sp.set("platform", platform);
      if (year) sp.set("year", year);
      sp.set("page", String(nextPage));

      const res = await fetch(`/api/search?${sp.toString()}`);
      const data = (await res.json()) as SearchResponse;
      if (data.results?.length) {
        setResults((prev) => {
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...data.results.filter((m) => !seen.has(m.id))];
        });
        setPage(nextPage);
      }
    } catch {
      // Leave existing results intact
    } finally {
      setLoadingMore(false);
    }
  };

  const applyFilter = (patch: Partial<{
    q: string;
    language: string;
    genre: string;
    platform: string;
    year: string;
  }>) => {
    const next = {
      q: patch.q ?? query,
      language: patch.language ?? language,
      genre: patch.genre ?? genre,
      platform: patch.platform ?? platform,
      year: patch.year ?? year,
    };
    setQuery(next.q);
    setLanguage(next.language);
    setGenre(next.genre);
    setPlatform(next.platform);
    setYear(next.year);
    updateUrl(next);
  };

  const clearAll = () => {
    applyFilter({ q: "", language: "", genre: "", platform: "", year: "" });
  };

  const activeFilterCount = [language, genre, platform, year].filter(Boolean).length;

  if (!configured) {
    return <SetupBanner />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Search &amp; <span className="text-accent">Discover</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Instant results across India — filter by language, genre, OTT
            platform, and release year.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-accent/60 hover:text-white"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-accent" />
          {filtersOpen ? "Hide Filters" : "Show Filters"}
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Main Search Input */}
      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-accent" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            updateUrl({ q: val, language, genre, platform, year });
          }}
          placeholder="Search Malayalam, Tamil, Hindi or English movies..."
          aria-label="Search movies"
          className="h-12 w-full rounded-2xl border border-white/15 bg-surface-elevated/90 pl-12 pr-12 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-accent focus:shadow-accent sm:h-14 sm:text-base"
        />
        {query && (
          <button
            type="button"
            onClick={() => applyFilter({ q: "" })}
            aria-label="Clear search query"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter Panel */}
      {filtersOpen && (
        <div className="glass-panel mb-8 space-y-5 rounded-2xl p-4 sm:p-5">
          {/* Language Pills */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Language
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyFilter({ language: "" })}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  !language
                    ? "border-accent bg-accent text-white shadow-accent-sm"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
                }`}
              >
                All
              </button>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => applyFilter({ language: lang.code })}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    language === lang.code
                      ? "border-accent bg-accent text-white shadow-accent-sm"
                      : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
                  }`}
                >
                  {lang.label}{" "}
                  <span className="ml-1 opacity-60">{lang.native}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Selects Grid: Genre, Platform, Year */}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                Genre
              </span>
              <select
                value={genre}
                onChange={(e) => applyFilter({ genre: e.target.value })}
                className="h-10 w-full rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none transition-colors focus:border-accent"
              >
                <option value="">All Genres</option>
                {genres.map((g) => (
                  <option key={g.id} value={String(g.id)}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                OTT Platform (India)
              </span>
              <select
                value={platform}
                onChange={(e) => applyFilter({ platform: e.target.value })}
                className="h-10 w-full rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none transition-colors focus:border-accent"
              >
                <option value="">All Platforms</option>
                {INDIA_OTT_PLATFORMS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                Release Year
              </span>
              <select
                value={year}
                onChange={(e) => applyFilter({ year: e.target.value })}
                className="h-10 w-full rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none transition-colors focus:border-accent"
              >
                <option value="">Any Year</option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {(activeFilterCount > 0 || query) && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-bright transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Reset search &amp; filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results Header */}
      <div className="mb-4 flex items-center justify-between text-xs text-zinc-400">
        <span>
          {loading
            ? "Searching TMDB..."
            : error
              ? "Error loading results"
              : `${totalResults.toLocaleString("en-IN")} movie${
                  totalResults === 1 ? "" : "s"
                } found`}
        </span>
        {platform && (
          <span className="text-zinc-500">
            Platform availability powered by JustWatch
          </span>
        )}
      </div>

      {error ? (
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
        <div className="glass-panel rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-bold text-white">
            No matching movies found
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            Try loosening your language, genre, OTT platform, or year filter.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-white shadow-accent hover:bg-accent-bright transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} dateMode="auto" />
            ))}
          </div>

          {page < totalPages && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-full border border-accent/60 bg-accent/15 px-6 py-2.5 text-sm font-semibold text-white shadow-accent-sm transition-all hover:bg-accent hover:shadow-accent disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading more...
                  </>
                ) : (
                  "Load more movies"
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
