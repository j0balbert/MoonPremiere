import Link from "next/link";
import { Clapperboard, Search } from "lucide-react";
import { getHomeFeedData } from "@/lib/tmdb";
import { SUPPORTED_LANGUAGES } from "@/lib/constants";
import { MovieRow } from "@/components/MovieRow";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Movies",
  description:
    "Explore trending, now-in-theatres, upcoming theatrical, and OTT movies across Malayalam, Tamil, Telugu, Hindi, English & Kannada.",
};

export default async function MoviesPage() {
  const feed = await getHomeFeedData();
  if (!feed.configured || feed.error) {
    return <SetupBanner error={feed.error} />;
  }

  return (
    <div className="pb-12 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              <Clapperboard className="h-7 w-7 text-accent" />
              Browse <span className="text-accent">Movies</span>
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Curated rows across theatres and OTT in India.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-accent/40 bg-accent/15 px-4 py-2 text-xs font-semibold text-accent-bright hover:bg-accent hover:text-white transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            Filter by Actor, Director, Genre &amp; Year
          </Link>
        </div>

        {/* Language browse cards */}
        <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <Link
              key={lang.code}
              href={`/search?language=${lang.code}`}
              className="cinema-card accent-glow-hover rounded-xl px-4 py-3 text-center"
            >
              <p className="font-display text-sm font-bold text-white">
                {lang.label}
              </p>
              <p className="text-[11px] text-zinc-500">{lang.native}</p>
            </Link>
          ))}
        </div>
      </div>

      <MovieRow
        title="Trending Now"
        subtitle="Popular titles in India this week."
        movies={feed.trending}
        dateMode="auto"
      />
      <MovieRow
        title="Now in Theatres"
        subtitle="Currently playing in Indian cinemas."
        movies={feed.nowInTheatres}
        dateMode="theatre"
      />
      <MovieRow
        title="Upcoming in Theatres"
        subtitle="Confirmed upcoming theatrical releases in India."
        movies={feed.upcomingTheatres}
        dateMode="theatre"
      />
      <MovieRow
        title="New & Recent on OTT"
        subtitle="Confirmed India digital releases."
        movies={feed.newOnOtt}
        dateMode="ott"
      />
    </div>
  );
}
