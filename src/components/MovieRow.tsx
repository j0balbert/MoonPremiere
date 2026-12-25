"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MovieSummary } from "@/lib/types";
import { MovieCard } from "./MovieCard";

interface MovieRowProps {
  id?: string;
  title: string;
  subtitle?: string;
  movies: MovieSummary[];
  dateMode?: "theatre" | "ott" | "auto";
  emptyMessage?: string;
}

export function MovieRow({
  id,
  title,
  subtitle,
  movies,
  dateMode = "auto",
  emptyMessage = "No confirmed titles available right now.",
}: MovieRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(320, el.clientWidth * 0.78),
      behavior: "smooth",
    });
  };

  return (
    <section id={id} className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className="h-5 w-1 rounded-full bg-accent shadow-accent-sm transition-colors duration-500"
              aria-hidden="true"
            />
            <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="mt-1 pl-3.5 text-xs text-zinc-400 sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>

        {movies.length > 0 && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-surface-elevated text-zinc-300 transition-all hover:border-accent/60 hover:text-white hover:shadow-accent-sm"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-surface-elevated text-zinc-300 transition-all hover:border-accent/60 hover:text-white hover:shadow-accent-sm"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-surface/50 px-5 py-8 text-center text-sm text-zinc-400">
          {emptyMessage}
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-3 pt-1 sm:mx-0 sm:gap-4 sm:px-0"
        >
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              dateMode={dateMode}
              className="w-[162px] shrink-0 snap-start sm:w-[196px] lg:w-[210px]"
            />
          ))}
        </div>
      )}
    </section>
  );
}
