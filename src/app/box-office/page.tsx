"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftRight, Info, Loader2, TrendingUp } from "lucide-react";
import {
  SUPPORTED_LANGUAGES,
  estimateInrCroreFromUsd,
  formatUSD,
  getLanguageLabel,
  getTmdbImageUrl,
} from "@/lib/constants";
import { formatReleaseDate } from "@/lib/dates";
import type { BoxOfficeResponse, MovieSummary } from "@/lib/types";
import { SetupBanner } from "@/components/SetupBanner";

type Timeframe = "week" | "year" | "all";

export default function BoxOfficePage() {
  const [timeframe, setTimeframe] = useState<Timeframe>("year");
  const [language, setLanguage] = useState("");
  const [data, setData] = useState<BoxOfficeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [compareA, setCompareA] = useState<number | null>(null);
  const [compareB, setCompareB] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const sp = new URLSearchParams({ timeframe });
    if (language) sp.set("language", language);

    fetch(`/api/box-office?${sp.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<BoxOfficeResponse>)
      .then((res) => {
        setData(res);
        if (res.movies?.length >= 2) {
          setCompareA(res.movies[0].id);
          setCompareB(res.movies[1].id);
        } else if (res.movies?.length === 1) {
          setCompareA(res.movies[0].id);
          setCompareB(null);
        }
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setData({
            configured: true,
            timeframe,
            language,
            movies: [],
            error: "Could not load box office data.",
          });
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [timeframe, language]);

  const movieA = useMemo(
    () => data?.movies.find((m) => m.id === compareA) ?? null,
    [data, compareA]
  );
  const movieB = useMemo(
    () => data?.movies.find((m) => m.id === compareB) ?? null,
    [data, compareB]
  );

  const maxRevenue = useMemo(
    () => Math.max(...(data?.movies.map((m) => m.revenue ?? 0) ?? [0]), 1),
    [data]
  );

  if (data && (!data.configured || data.error)) {
    return <SetupBanner error={data.error} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          <TrendingUp className="h-7 w-7 text-accent" />
          Box Office <span className="text-accent">Tracker</span>
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-zinc-400">
          Verified worldwide gross &amp; production budgets reported on TMDB.
          Compare two movies side-by-side and filter by timeframe or language.
        </p>
      </div>

      {/* Transparency Banner */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3.5 text-xs leading-relaxed text-amber-100/90">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          <strong>Data honesty label:</strong> Worldwide gross &amp; budgets
          shown below are <strong>Reported (TMDB, USD)</strong>. INR Crore
          values are rough exchange-rate <strong>Estimates</strong> (₹85/USD).
          Day-1 opening, first-week, India-only, Kerala-only collections &amp;
          trade verdicts are never fabricated — they appear only when supplied
          via a verified report in your Supabase{" "}
          <code className="rounded bg-black/40 px-1">box_office_reports</code>{" "}
          table.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel mb-6 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "week", label: "Recent (30 Days)" },
              { id: "year", label: `This Year (${new Date().getFullYear()})` },
              { id: "all", label: "All-Time Top" },
            ] as const
          ).map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTimeframe(tf.id)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                timeframe === tf.id
                  ? "border-accent bg-accent text-white"
                  : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLanguage("")}
            className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
              !language
                ? "border-accent bg-accent/20 text-accent-bright"
                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
            }`}
          >
            All
          </button>
          {SUPPORTED_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                language === l.code
                  ? "border-accent bg-accent/20 text-accent-bright"
                  : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Fetching box office figures from TMDB...
        </div>
      ) : !data || data.movies.length === 0 ? (
        <div className="cinema-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No movies with reported TMDB box office figures were found for this
          filter yet. Try switching to <strong>This Year</strong> or{" "}
          <strong>All-Time Top</strong>.
        </div>
      ) : (
        <>
          {/* Two-Movie Comparison Tool */}
          {data.movies.length >= 2 && (
            <section className="glass-panel mb-8 rounded-2xl p-5">
              <div className="mb-4 flex items-center gap-2">
                <ArrowLeftRight className="h-4 w-4 text-accent" />
                <h2 className="font-display text-lg font-bold text-white">
                  Compare Two Movies
                </h2>
              </div>
              <div className="mb-5 grid gap-3 sm:grid-cols-2">
                <select
                  aria-label="Select first movie to compare"
                  value={compareA ?? ""}
                  onChange={(e) => setCompareA(Number(e.target.value))}
                  className="h-10 rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none focus:border-accent"
                >
                  {data.movies.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({formatUSD(m.revenue)})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select second movie to compare"
                  value={compareB ?? ""}
                  onChange={(e) => setCompareB(Number(e.target.value))}
                  className="h-10 rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none focus:border-accent"
                >
                  {data.movies.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({formatUSD(m.revenue)})
                    </option>
                  ))}
                </select>
              </div>

              {movieA && movieB && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {[movieA, movieB].map((m) => (
                    <CompareCard key={m.id} movie={m} other={m.id === movieA.id ? movieB : movieA} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Ranked Table / Cards */}
          <section className="space-y-3">
            {data.movies.map((m, idx) => {
              const poster = getTmdbImageUrl(m.posterPath, "w185");
              const pct =
                m.revenue && maxRevenue > 0
                  ? Math.max(4, Math.round((m.revenue / maxRevenue) * 100))
                  : 0;
              const inrEst = estimateInrCroreFromUsd(m.revenue);
              const multiple =
                m.budget && m.revenue && m.budget > 0
                  ? (m.revenue / m.budget).toFixed(2)
                  : null;

              return (
                <Link
                  key={m.id}
                  href={`/movie/${m.id}`}
                  className="cinema-card accent-glow-hover flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3.5 sm:w-[34%] shrink-0">
                    <span className="w-7 text-center font-display text-xl font-bold text-zinc-500">
                      {idx + 1}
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
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-white">
                        {m.title}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {getLanguageLabel(m.originalLanguage)} •{" "}
                        {formatReleaseDate(m.releaseDate)}
                      </p>
                    </div>
                  </div>

                  {/* Bar + Numbers */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                          Worldwide (Reported)
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-lg font-bold text-accent-bright">
                            {formatUSD(m.revenue)}
                          </span>
                          {inrEst && (
                            <span className="text-[11px] text-zinc-400">
                              {inrEst} <em className="text-zinc-500">est.</em>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                          Budget (Reported)
                        </span>
                        <p className="text-sm font-semibold text-zinc-200">
                          {formatUSD(m.budget)}
                          {multiple && (
                            <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                              {multiple}× gross/budget
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-zinc-500">
                      <span>Opening Day: Not available</span>
                      <span>First Week: Not available</span>
                      <span>India / Kerala: Not available</span>
                      <span>Verdict: Unverified</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}

function CompareCard({
  movie,
  other,
}: {
  movie: MovieSummary;
  other: MovieSummary;
}) {
  const poster = getTmdbImageUrl(movie.posterPath, "w185");
  const revLead = (movie.revenue ?? 0) > (other.revenue ?? 0);
  return (
    <div
      className={`rounded-xl border p-4 ${
        revLead ? "border-accent/50 bg-accent/[0.07]" : "border-white/10 bg-black/40"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
          {poster && (
            <Image
              src={poster}
              alt={movie.title}
              fill
              sizes="44px"
              className="object-cover"
            />
          )}
        </div>
        <div className="min-w-0">
          <Link
            href={`/movie/${movie.id}`}
            className="block truncate font-display text-base font-bold text-white hover:text-accent-bright"
          >
            {movie.title}
          </Link>
          <p className="text-xs text-zinc-400">
            {getLanguageLabel(movie.originalLanguage)}
          </p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-zinc-500">Worldwide Gross</dt>
          <dd className="font-display text-base font-bold text-white">
            {formatUSD(movie.revenue)}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">Budget</dt>
          <dd className="font-display text-base font-bold text-zinc-200">
            {formatUSD(movie.budget)}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">TMDB Rating</dt>
          <dd className="font-semibold text-amber-300">
            {movie.voteAverage > 0 ? `${movie.voteAverage.toFixed(1)} / 10` : "N/A"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">India / Kerala</dt>
          <dd className="text-zinc-400">Not available</dd>
        </div>
      </dl>
    </div>
  );
}
