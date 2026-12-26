import Link from "next/link";
import { ArrowRight, CalendarDays, Timer } from "lucide-react";
import { getHomeFeedData } from "@/lib/tmdb";
import { HeroSpotlight } from "@/components/HeroSpotlight";
import { MovieRow } from "@/components/MovieRow";
import { CountdownCard } from "@/components/CountdownCard";
import { TrailerShowcaseRow } from "@/components/TrailerShowcaseRow";
import { BoxOfficeHighlightRow } from "@/components/BoxOfficeHighlightRow";
import { QuizTeaserCard } from "@/components/QuizTeaserCard";
import { HomeRecommendationsRow } from "@/components/HomeRecommendationsRow";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const feed = await getHomeFeedData();

  if (!feed.configured || feed.error) {
    return <SetupBanner error={feed.error} />;
  }

  const heroMovie =
    feed.trending[0] ?? feed.nowInTheatres[0] ?? feed.newOnOtt[0];
  const trendingRest = heroMovie
    ? feed.trending.filter((m) => m.id !== heroMovie.id)
    : feed.trending;

  const featuredCountdown = feed.countdownMovies[0] ?? null;

  return (
    <div className="space-y-2 pb-10">
      {/* 1. Cinematic Hero Section */}
      {heroMovie && <HeroSpotlight movie={heroMovie} />}

      {/* Language & Hub Quick Strip */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { code: "", label: "All" },
              { code: "ml", label: "Malayalam" },
              { code: "ta", label: "Tamil" },
              { code: "te", label: "Telugu" },
              { code: "hi", label: "Hindi" },
              { code: "en", label: "English" },
              { code: "kn", label: "Kannada" },
            ].map((lang) => (
              <Link
                key={lang.label}
                href={lang.code ? `/search?language=${lang.code}` : "/movies"}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-accent/50 hover:bg-accent/15 hover:text-white"
              >
                {lang.label}
              </Link>
            ))}
          </div>

          <Link
            href="/calendar"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-bright hover:underline"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Release Calendar
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* 2. Trending Movies */}
      <MovieRow
        id="trending"
        title="Trending Now"
        subtitle="Most talked-about films across India this week."
        movies={trendingRest.length > 0 ? trendingRest : feed.trending}
        dateMode="auto"
      />

      {/* 3. Upcoming Theatrical Releases */}
      <MovieRow
        id="upcoming-theatres"
        title="Upcoming in Theatres"
        subtitle="Confirmed upcoming theatrical releases in India."
        movies={feed.upcomingTheatres}
        dateMode="theatre"
      />

      {/* 4. Upcoming OTT Releases (plus new this week) */}
      <MovieRow
        id="new-on-ott"
        title="New & Recent on OTT"
        subtitle="Confirmed digital releases streaming in India (Netflix, Prime Video, JioHotstar & more)."
        movies={feed.newOnOtt}
        dateMode="ott"
        emptyMessage="No confirmed India OTT releases found in TMDB for this window yet."
      />

      <MovieRow
        id="coming-soon-ott"
        title="Upcoming OTT Releases"
        subtitle="Only titles with confirmed India digital dates — unannounced dates are never guessed."
        movies={feed.comingSoonOtt}
        dateMode="ott"
        emptyMessage="No upcoming India OTT dates are officially confirmed on TMDB right now. Check back soon!"
      />

      {/* 5. Live Movie Countdown */}
      {featuredCountdown && (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-accent" aria-hidden="true" />
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                  <Timer className="h-5 w-5 text-accent" />
                  Live Release Countdown
                </h2>
                <p className="text-xs text-zinc-400 sm:text-sm">
                  Real-time countdown to the next confirmed release date in India.
                </p>
              </div>
            </div>
            <Link
              href="/countdown"
              className="hidden items-center gap-1 text-xs font-semibold text-accent-bright hover:underline sm:inline-flex"
            >
              All Countdowns
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <CountdownCard movie={featuredCountdown} />
        </section>
      )}

      {/* 6. Recently Released Trailers */}
      <TrailerShowcaseRow items={feed.trailers} />

      {/* 7. Popular Box Office Movies */}
      <BoxOfficeHighlightRow movies={feed.boxOfficeTop} />

      {/* 8. Daily Movie Quiz */}
      <QuizTeaserCard />

      {/* 9. Personalized Recommendations */}
      <HomeRecommendationsRow />
    </div>
  );
}
