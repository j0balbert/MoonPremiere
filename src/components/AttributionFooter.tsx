"use client";

import Link from "next/link";
import { useIntro } from "@/context/IntroContext";
import { BrandMark } from "./BrandMark";

export function AttributionFooter() {
  const { replayIntro } = useIntro();

  return (
    <footer className="relative z-10 mt-20 border-t border-white/10 bg-void/90 pb-24 pt-12 lg:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <BrandMark className="h-7 w-7 transition-transform duration-300 group-hover:scale-105" />
              <span className="font-display text-lg font-bold tracking-tight text-white">
                Moon<span className="text-accent">Premiere</span>
              </span>
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-400">
              MOON PREMIERE — Your Universe of Cinema.
            </p>
            <p className="text-sm leading-relaxed text-zinc-400">
              Track theatrical &amp; OTT releases, live countdowns, streaming
              availability, box office performance, and daily movie quizzes
              across Malayalam, Tamil, Telugu, Hindi, and English films.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                Discover
              </h3>
              <ul className="space-y-2 text-zinc-300">
                <li>
                  <Link href="/" className="hover:text-accent-bright transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/movies" className="hover:text-accent-bright transition-colors">
                    Movies
                  </Link>
                </li>
                <li>
                  <Link href="/calendar" className="hover:text-accent-bright transition-colors">
                    Release Calendar
                  </Link>
                </li>
                <li>
                  <Link href="/ott" className="hover:text-accent-bright transition-colors">
                    OTT Hub
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                Track &amp; Play
              </h3>
              <ul className="space-y-2 text-zinc-300">
                <li>
                  <Link href="/countdown" className="hover:text-accent-bright transition-colors">
                    Live Countdown
                  </Link>
                </li>
                <li>
                  <Link href="/box-office" className="hover:text-accent-bright transition-colors">
                    Box Office
                  </Link>
                </li>
                <li>
                  <Link href="/quiz" className="hover:text-accent-bright transition-colors">
                    Daily Movie Quiz
                  </Link>
                </li>
                <li>
                  <Link href="/watchlist" className="hover:text-accent-bright transition-colors">
                    Watchlist
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                Settings
              </h3>
              <ul className="space-y-2 text-zinc-300">
                <li>
                  <Link href="/notifications" className="hover:text-accent-bright transition-colors">
                    Notifications
                  </Link>
                </li>
                <li>
                  <Link href="/search" className="hover:text-accent-bright transition-colors">
                    Advanced Search
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={replayIntro}
                    className="text-left hover:text-accent-bright transition-colors"
                  >
                    Replay Intro
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Required TMDB & JustWatch Attribution */}
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400">
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1 font-semibold tracking-wider text-white transition-colors hover:border-accent/50"
            >
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              TMDB
            </a>
            <p>
              This product uses the TMDB API but is not endorsed or certified
              by TMDB.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span>Where-to-watch data provided by</span>
            <a
              href="https://www.justwatch.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-300 hover:text-amber-200 transition-colors"
            >
              JustWatch
            </a>
          </div>
        </div>

        {/* Creator Credit */}
        <div className="mt-5 border-t border-white/5 pt-4 text-center text-xs text-zinc-500">
          Made by{" "}
          <span className="font-semibold text-accent-bright">Job Albert</span>
        </div>
      </div>
    </footer>
  );
}
