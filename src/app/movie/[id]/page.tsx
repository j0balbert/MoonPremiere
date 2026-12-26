import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Film,
  Star,
  TrendingUp,
  Tv,
  Users,
} from "lucide-react";
import { getMovieDetails, isTmdbConfigured } from "@/lib/tmdb";
import {
  estimateInrCroreFromUsd,
  formatUSD,
  getLanguageLabel,
  getTmdbImageUrl,
} from "@/lib/constants";
import { formatReleaseDate, formatRuntime, getReleaseYear } from "@/lib/dates";
import { MovieDetailActions } from "@/components/MovieDetailActions";
import { WhereToWatchSection } from "@/components/WhereToWatchSection";
import { MovieRow } from "@/components/MovieRow";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  if (!isTmdbConfigured()) return { title: "Movie Details" };
  const { id } = await context.params;
  const movieId = Number(id);
  if (!Number.isFinite(movieId) || movieId <= 0) {
    return { title: "Movie Not Found" };
  }
  try {
    const movie = await getMovieDetails(movieId);
    if (!movie) return { title: "Movie Not Found" };
    const ogImg = getTmdbImageUrl(movie.backdropPath || movie.posterPath, "w1280");
    return {
      title: `${movie.title} (${getReleaseYear(movie.releaseDate)}) — Release Date & OTT`,
      description:
        movie.overview?.slice(0, 155) ||
        `Check theatre release date, OTT availability, cast, trailer, and box office details for ${movie.title} on Moon Premiere.`,
      openGraph: {
        title: `${movie.title} | Moon Premiere`,
        description: movie.overview?.slice(0, 155) || undefined,
        images: ogImg ? [{ url: ogImg, width: 1280, height: 720 }] : undefined,
        type: "video.movie",
      },
    };
  } catch {
    return { title: "Movie Details" };
  }
}

export default async function MovieDetailPage(context: {
  params: Promise<{ id: string }>;
}) {
  if (!isTmdbConfigured()) {
    return <SetupBanner />;
  }

  const { id } = await context.params;
  const movieId = Number(id);
  if (!Number.isFinite(movieId) || movieId <= 0) {
    notFound();
  }

  let movie = null;
  try {
    movie = await getMovieDetails(movieId);
  } catch (err) {
    return <SetupBanner error={(err as Error).message} />;
  }

  if (!movie) {
    notFound();
  }

  const backdrop = getTmdbImageUrl(movie.backdropPath, "w1280");
  const poster = getTmdbImageUrl(movie.posterPath, "w500");
  const inrRevEst = estimateInrCroreFromUsd(movie.boxOffice.worldwideRevenueUSD);
  const regional = movie.boxOffice.regional;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    alternateName:
      movie.originalTitle !== movie.title ? movie.originalTitle : undefined,
    image: poster ?? undefined,
    datePublished: movie.theatreDateIN ?? movie.releaseDate ?? undefined,
    description: movie.overview || undefined,
    director: movie.directors.map((d) => ({ "@type": "Person", name: d.name })),
    actor: movie.cast.slice(0, 6).map((c) => ({ "@type": "Person", name: c.name })),
    aggregateRating:
      movie.voteCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: Number(movie.voteAverage.toFixed(1)),
            ratingCount: movie.voteCount,
            bestRating: 10,
            worstRating: 0,
          }
        : undefined,
  };

  return (
    <div className="pb-14">
      {/* Structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Backdrop Hero */}
      <div className="relative w-full overflow-hidden border-b border-white/[0.08]">
        <div className="relative h-[250px] w-full sm:h-[360px] lg:h-[420px]">
          {backdrop ? (
            <Image
              src={backdrop}
              alt={movie.title}
              fill
              priority
              sizes="100vw"
              className="object-cover object-top opacity-65"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-zinc-900 to-black" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-black/30" />
        </div>

        <div className="absolute left-4 top-4 sm:left-6 lg:left-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/65 px-3.5 py-1.5 text-xs font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-accent/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto -mt-28 max-w-7xl px-4 sm:-mt-36 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start">
          {/* Poster */}
          <div className="mx-auto w-[190px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl sm:w-[240px] md:mx-0 md:w-[260px]">
            <div className="relative aspect-[2/3] w-full">
              {poster ? (
                <Image
                  src={poster}
                  alt={movie.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 240px, 260px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4 text-center text-sm text-zinc-500">
                  Poster not available
                </div>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="flex-1 space-y-6 pt-2 md:pt-14">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md border border-accent/40 bg-accent/15 px-2.5 py-1 font-semibold text-accent-bright">
                  {getLanguageLabel(movie.originalLanguage)}
                </span>
                {movie.certificationIN && (
                  <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 font-semibold text-white">
                    {movie.certificationIN}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {formatRuntime(movie.runtime)}
                </span>
                {movie.voteAverage > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-semibold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-300" />
                    {movie.voteAverage.toFixed(1)}
                    <span className="font-normal text-amber-200/70">
                      ({movie.voteCount.toLocaleString("en-IN")})
                    </span>
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {movie.title}
              </h1>

              {movie.originalTitle && movie.originalTitle !== movie.title && (
                <p className="mt-1 text-sm text-zinc-400">
                  Original title: {movie.originalTitle}
                </p>
              )}

              {movie.tagline && (
                <p className="mt-2 text-sm italic text-zinc-400 sm:text-base">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}

              {movie.directors.length > 0 && (
                <p className="mt-2 text-xs text-zinc-300 sm:text-sm">
                  <span className="text-zinc-500">Directed by</span>{" "}
                  <strong className="font-semibold text-white">
                    {movie.directors.map((d) => d.name).join(", ")}
                  </strong>
                  {movie.composers.length > 0 && (
                    <>
                      <span className="mx-2 text-zinc-600">•</span>
                      <span className="text-zinc-500">Music</span>{" "}
                      <strong className="font-medium text-zinc-200">
                        {movie.composers[0].name}
                      </strong>
                    </>
                  )}
                </p>
              )}

              {movie.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {movie.genres.map((g) => (
                    <Link
                      key={g.id}
                      href={`/search?genre=${g.id}`}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300 transition-colors hover:border-accent/50 hover:text-white"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Trailer, Watchlist, Watched, Notify Actions */}
            <MovieDetailActions movie={movie} trailer={movie.trailer} />

            {/* Confirmed India Release Dates */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Film className="h-4 w-4 text-accent" />
                  Theatre Release (India)
                </div>
                <p className="mt-2 font-display text-lg font-bold text-white">
                  {formatReleaseDate(movie.theatreDateIN)}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {movie.theatreDateIN
                    ? "Confirmed theatrical date on TMDB"
                    : "Not announced — no confirmed India theatrical date"}
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Tv className="h-4 w-4 text-accent" />
                  OTT Release Date (India)
                </div>
                <p className="mt-2 font-display text-lg font-bold text-white">
                  {formatReleaseDate(movie.ottDateIN)}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {movie.ottDateIN
                    ? "Confirmed digital date on TMDB"
                    : "Not announced — never guessed"}
                </p>
              </div>
            </div>

            {/* Country-Selectable Where to Watch */}
            <WhereToWatchSection
              movieId={movie.id}
              initialCountry="IN"
              initialProviders={movie.providersIN}
              initialLink={movie.watchProvidersLinkIN}
              initialOttDate={movie.ottDateIN}
            />

            {/* Box Office Summary Card */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <TrendingUp className="h-4 w-4 text-accent" />
                  Box Office Summary
                </h2>
                <Link
                  href="/box-office"
                  className="text-xs font-medium text-accent-bright hover:underline"
                >
                  Open Tracker →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs">
                <div>
                  <p className="text-zinc-500">Budget (TMDB)</p>
                  <p className="mt-1 font-display text-base font-bold text-white">
                    {regional?.budget?.amount ?? formatUSD(movie.boxOffice.budgetUSD)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Worldwide Gross</p>
                  <p className="mt-1 font-display text-base font-bold text-accent-bright">
                    {regional?.worldwideCollection?.amount ??
                      formatUSD(movie.boxOffice.worldwideRevenueUSD)}
                  </p>
                  {!regional?.worldwideCollection && inrRevEst && (
                    <p className="text-[10px] text-zinc-500">{inrRevEst} est.</p>
                  )}
                </div>
                <div>
                  <p className="text-zinc-500">India / Kerala</p>
                  <p className="mt-1 font-medium text-zinc-300">
                    {regional?.indiaCollection?.amount ?? "Not available"}
                    {regional?.keralaCollection?.amount
                      ? ` / ${regional.keralaCollection.amount}`
                      : ""}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Opening Day / Verdict</p>
                  <p className="mt-1 font-medium text-zinc-300">
                    {regional?.openingDay?.amount ?? "Not available"}
                    {regional?.verdict?.label ? ` • ${regional.verdict.label}` : ""}
                  </p>
                </div>
              </div>
            </div>

            {/* Synopsis */}
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Overview
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                {movie.overview || "Overview not available yet."}
              </p>
            </div>
          </div>
        </div>

        {/* Cast */}
        {movie.cast.length > 0 && (
          <section className="mt-12">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-accent" aria-hidden="true" />
              <Users className="h-4 w-4 text-accent" />
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Cast
              </h2>
            </div>

            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {movie.cast.map((person) => {
                const avatar = getTmdbImageUrl(person.profilePath, "w185");
                return (
                  <Link
                    key={person.id}
                    href={`/search?mode=actor&q=${encodeURIComponent(person.name)}`}
                    className="w-[122px] shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-surface transition-colors hover:border-accent/45 sm:w-[136px]"
                  >
                    <div className="relative aspect-[3/4] w-full bg-zinc-900">
                      {avatar ? (
                        <Image
                          src={avatar}
                          alt={person.name}
                          fill
                          sizes="136px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-lg font-bold text-zinc-600">
                          {person.name.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-white">
                        {person.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                        {person.character || "Cast"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Crew */}
        {movie.crew.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 font-display text-lg font-bold text-white">
              Key Crew
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {movie.crew.map((person) => (
                <Link
                  key={`${person.id}-${person.job}`}
                  href={`/search?mode=${person.job === "Director" ? "director" : "actor"}&q=${encodeURIComponent(person.name)}`}
                  className="cinema-card accent-glow-hover rounded-xl px-3.5 py-2.5"
                >
                  <p className="truncate text-xs font-semibold text-white">
                    {person.name}
                  </p>
                  <p className="truncate text-[11px] text-zinc-400">
                    {person.job}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Similar Movies */}
      {movie.similar.length > 0 && (
        <div className="mt-10">
          <MovieRow
            title="Similar Movies"
            subtitle="Related titles from TMDB."
            movies={movie.similar}
            dateMode="auto"
          />
        </div>
      )}
    </div>
  );
}
