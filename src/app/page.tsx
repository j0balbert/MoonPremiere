import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { getHomeFeedData } from "@/lib/tmdb";
import { HeroSpotlight } from "@/components/HeroSpotlight";
import { MovieRow } from "@/components/MovieRow";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const feed = await getHomeFeedData();

  if (!feed.configured || feed.error) {
    return <SetupBanner error={feed.error} />;
  }

  const heroMovie = feed.trending[0] ?? feed.nowInTheatres[0] ?? feed.newOnOtt[0];
  const trendingRest = heroMovie
    ? feed.trending.filter((m) => m.id !== heroMovie.id)
    : feed.trending;

  return (
    <div className="space-y-2 pb-10">
      {heroMovie && <HeroSpotlight movie={heroMovie} />}

      {/* Language quick-filter bar */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { code: "", label: "All Languages" },
              { code: "ml", label: "Malayalam" },
              { code: "ta", label: "Tamil" },
              { code: "hi", label: "Hindi" },
              { code: "en", label: "English" },
            ].map((lang) => (
              <Link
                key={lang.label}
                href={lang.code ? `/search?language=${lang.code}` : "/search"}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-all hover:border-accent/60 hover:bg-accent/15 hover:text-white hover:shadow-accent-sm"
              >
                {lang.label}
              </Link>
            ))}
          </div>

          <Link
            href="/recommendations"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-bright transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Picked for your watchlist
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <MovieRow
        id="trending"
        title="Trending Now"
        subtitle="Most talked-about Malayalam, Tamil, Hindi & English films in India this week."
        movies={trendingRest.length > 0 ? trendingRest : feed.trending}
        dateMode="auto"
      />

      <MovieRow
        id="new-on-ott"
        title="New on OTT this week"
        subtitle="Recently confirmed digital releases streaming in India (Netflix, Prime Video, JioHotstar & more)."
        movies={feed.newOnOtt}
        dateMode="ott"
        emptyMessage="No confirmed India OTT releases found in TMDB for this window yet."
      />

      <MovieRow
        id="coming-soon-ott"
        title="Coming soon on OTT"
        subtitle="Only movies with a confirmed India digital release date are listed — unannounced dates are never guessed."
        movies={feed.comingSoonOtt}
        dateMode="ott"
        emptyMessage="No upcoming India OTT dates are officially confirmed on TMDB right now. Check back soon!"
      />

      <MovieRow
        id="now-in-theatres"
        title="Now in theatres"
        subtitle="Playing across cinemas in India."
        movies={feed.nowInTheatres}
        dateMode="theatre"
      />

      <MovieRow
        id="upcoming-theatres"
        title="Upcoming in theatres"
        subtitle="Confirmed upcoming theatrical releases in India."
        movies={feed.upcomingTheatres}
        dateMode="theatre"
      />
    </div>
  );
}
