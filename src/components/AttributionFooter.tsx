"use client";

import Link from "next/link";
import { useIntro } from "@/context/IntroContext";
import { BrandMark } from "./BrandMark";

export function AttributionFooter() {
  const { replayIntro } = useIntro();

  return (
    <footer className="relative z-10 mt-20 border-t border-white/10 bg-void/80 pb-24 pt-10 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <BrandMark className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
              <span className="font-display text-lg font-bold tracking-tight text-white">
                Moon<span className="text-accent">Premiere</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Your night-sky guide to theatrical and OTT movie releases across
              India — covering Malayalam, Tamil, Hindi, and English cinema. If a
              release date isn&apos;t confirmed, we show &ldquo;Not announced&rdquo;.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 text-sm">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                Explore
              </h3>
              <ul className="space-y-2 text-zinc-300">
                <li>
                  <Link href="/" className="hover:text-accent transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/search"
                    className="hover:text-accent transition-colors"
                  >
                    Search &amp; Filters
                  </Link>
                </li>
                <li>
                  <Link
                    href="/watchlist"
                    className="hover:text-accent transition-colors"
                  >
                    Watchlist
                  </Link>
                </li>
                <li>
                  <Link
                    href="/recommendations"
                    className="hover:text-accent transition-colors"
                  >
                    Recommendations
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                Experience
              </h3>
              <ul className="space-y-2 text-zinc-300">
                <li>
                  <button
                    type="button"
                    onClick={replayIntro}
                    className="hover:text-accent transition-colors text-left"
                  >
                    Replay Intro
                  </button>
                </li>
                <li className="text-zinc-500">Default region: India (IN)</li>
                <li className="text-zinc-500">Accent rotates each visit</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Required TMDB & JustWatch Attribution */}
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-semibold tracking-wider text-white transition-colors hover:border-accent/50"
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
          <span className="font-semibold text-accent">Job Albert</span>
        </div>
      </div>
    </footer>
  );
}
