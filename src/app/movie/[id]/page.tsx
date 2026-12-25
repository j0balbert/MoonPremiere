import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  Film,
  Star,
  Tv,
  Users,
} from "lucide-react";
import { getMovieDetails, isTmdbConfigured } from "@/lib/tmdb";
import { getLanguageLabel, getTmdbImageUrl } from "@/lib/constants";
import { formatReleaseDate, formatRuntime } from "@/lib/dates";
import { MovieDetailActions } from "@/components/MovieDetailActions";
import { MovieRow } from "@/components/MovieRow";
import { SetupBanner } from "@/components/SetupBanner";
import type { WatchProvider } from "@/lib/types";

export const dynamic = "force-dynamic";

const PROVIDER_GROUP_LABELS: Record<WatchProvider["type"], string> = {
  flatrate: "Stream (Subscription)",
  free: "Free",
  ads: "Free with Ads",
  rent: "Rent",
  buy: "Buy",
};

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

  // Group India watch providers cleanly by monetization type
  const providerGroups = (
    ["flatrate", "free", "ads", "rent", "buy"] as WatchProvider["type"][]
  )
    .map((type) => ({
      type,
      label: PROVIDER_GROUP_LABELS[type],
      items: movie.providersIN.filter((p) => p.type === type),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="pb-14">
      {/* Backdrop Hero */}
      <div className="relative w-full overflow-hidden border-b border-white/[0.08]">
        <div className="relative h-[240px] w-full sm:h-[340px] lg:h-[400px]">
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
          <div
            className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-96 rounded-full opacity-20 blur-3xl"
            style={{ background: "rgb(var(--accent-rgb))" }}
          />
        </div>

        {/* Back button */}
        <div className="absolute left-4 top-4 sm:left-6 lg:left-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 text-xs font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-accent/60 hover:text-white"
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
                <span className="rounded-full border border-accent/40 bg-accent/15 px-3 py-1 font-semibold text-accent-bright">
                  {getLanguageLabel(movie.originalLanguage)}
                </span>
                {movie.certificationIN && (
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-semibold text-white">
                    {movie.certificationIN}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {formatRuntime(movie.runtime)}
                </span>
                {movie.voteAverage > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-semibold text-amber-300">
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

              {movie.tagline && (
                <p className="mt-2 text-sm italic text-zinc-400 sm:text-base">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}

              {movie.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {movie.genres.map((g) => (
                    <Link
                      key={g.id}
                      href={`/search?genre=${g.id}`}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300 transition-colors hover:border-accent/50 hover:text-white"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Trailer, Watchlist, Watched Actions */}
            <MovieDetailActions movie={movie} trailer={movie.trailer} />

            {/* Confirmed India Release Dates Cards */}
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
                    : "No confirmed India theatrical date on TMDB"}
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
                    : "Not announced — we never guess unconfirmed dates"}
                </p>
              </div>
            </div>

            {/* Where to Watch in India */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Calendar className="h-4 w-4 text-accent" />
                  Where to Watch in India
                </h2>
                <span className="text-[11px] text-zinc-400">
                  Powered by{" "}
                  <a
                    href="https://www.justwatch.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-amber-300 hover:text-amber-200"
                  >
                    JustWatch
                  </a>
                </span>
              </div>

              {providerGroups.length === 0 ? (
                <p className="mt-3 text-sm text-zinc-400">
                  Streaming platform:{" "}
                  <strong className="font-semibold text-white">
                    Not announced
                  </strong>
                  . No OTT provider is currently listed for India on TMDB /
                  JustWatch.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {providerGroups.map((group) => (
                    <div key={group.type}>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        {group.label}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {group.items.map((p) => {
                          const logo = getTmdbImageUrl(p.logoPath, "w185");
                          return (
                            <div
                              key={`${p.providerId}-${p.type}`}
                              className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-medium text-white"
                            >
                              {logo && (
                                <Image
                                  src={logo}
                                  alt={p.displayName}
                                  width={28}
                                  height={28}
                                  className="h-7 w-7 rounded-lg object-cover"
                                />
                              )}
                              <span>{p.displayName}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {movie.watchProvidersLinkIN && (
                    <a
                      href={movie.watchProvidersLinkIN}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-bright transition-colors"
                    >
                      View full India watch links on TMDB / JustWatch
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Synopsis */}
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Synopsis
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                {movie.overview || "Synopsis not available yet."}
              </p>
            </div>
          </div>
        </div>

        {/* Cast Section */}
        {movie.cast.length > 0 && (
          <section className="mt-12">
            <div className="mb-4 flex items-center gap-2.5">
              <span
                className="h-5 w-1 rounded-full bg-accent shadow-accent-sm"
                aria-hidden="true"
              />
              <Users className="h-4 w-4 text-accent" />
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Cast
              </h2>
            </div>

            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {movie.cast.map((person) => {
                const avatar = getTmdbImageUrl(person.profilePath, "w185");
                return (
                  <div
                    key={person.id}
                    className="w-[122px] shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-surface/90 sm:w-[136px]"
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
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Similar Movies */}
      {movie.similar.length > 0 && (
        <div className="mt-8">
          <MovieRow
            title="More Like This"
            subtitle="Related titles from TMDB."
            movies={movie.similar}
            dateMode="auto"
          />
        </div>
      )}
    </div>
  );
}
