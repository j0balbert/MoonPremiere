"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, X, ArrowRight, Star } from "lucide-react";
import { getLanguageLabel, getTmdbImageUrl } from "@/lib/constants";
import { getReleaseYear } from "@/lib/dates";
import type { MovieSummary, SearchResponse } from "@/lib/types";

const STAR_BURST = [
  { angle: 0, dist: 38, size: 9 },
  { angle: 45, dist: 46, size: 7 },
  { angle: 90, dist: 34, size: 8 },
  { angle: 135, dist: 48, size: 6 },
  { angle: 180, dist: 40, size: 9 },
  { angle: 225, dist: 46, size: 7 },
  { angle: 270, dist: 36, size: 8 },
  { angle: 315, dist: 44, size: 6 },
];

export function SearchButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const burstTimerRef = useRef<number | null>(null);

  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MovieSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [configured, setConfigured] = useState(true);

  const triggerOpen = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      setBurstKey((k) => k + 1);
      setShowBurst(true);
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = window.setTimeout(() => {
        setShowBurst(false);
      }, 650);
    }
    setExpanded(true);
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const closeSearch = () => {
    setExpanded(false);
    setShowBurst(false);
    setQuery("");
    setResults([]);
  };

  useEffect(() => {
    if (!expanded) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        closeSearch();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [expanded]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!expanded || trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&page=1`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as SearchResponse;
        setConfigured(data.configured);
        setResults(data.results.slice(0, 6));
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, expanded]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    closeSearch();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center justify-end">
      {/* Ripple & Star Burst emitted on open (auto-clears after 650ms) */}
      <AnimatePresence>
        {showBurst && burstKey > 0 && expanded && (
          <div
            key={burstKey}
            className="pointer-events-none absolute left-[20px] top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="search-ripple absolute h-9 w-9 rounded-full border-2 border-accent" />
            {STAR_BURST.map((star, idx) => {
              const rad = (star.angle * Math.PI) / 180;
              const tx = Math.cos(rad) * star.dist;
              const ty = Math.sin(rad) * star.dist;
              return (
                <motion.svg
                  key={idx}
                  viewBox="0 0 24 24"
                  width={star.size}
                  height={star.size}
                  className="absolute fill-accent-bright"
                  initial={{ opacity: 0.95, scale: 0.3, x: 0, y: 0, rotate: 0 }}
                  animate={{
                    opacity: 0,
                    scale: 1.15,
                    x: tx,
                    y: ty,
                    rotate: 90,
                  }}
                  transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                >
                  <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
                </motion.svg>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {!expanded ? (
          <motion.button
            key="search-trigger"
            type="button"
            onClick={triggerOpen}
            aria-label="Open movie search"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}
            className={`group relative inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-surface-elevated/90 text-zinc-100 transition-all duration-300 hover:border-accent hover:shadow-accent ${
              compact ? "h-9 w-9" : "h-10 px-4"
            }`}
          >
            <Search className="h-4 w-4 text-accent transition-transform duration-300 group-hover:scale-110" />
            {!compact && (
              <span className="text-sm font-medium text-zinc-200 group-hover:text-white">
                Search
              </span>
            )}
          </motion.button>
        ) : (
          <motion.form
            key="search-bar"
            onSubmit={handleSubmit}
            initial={{ width: compact ? 36 : 112, opacity: 0.7 }}
            animate={{
              width: compact ? 236 : 320,
              opacity: 1,
            }}
            exit={{ width: compact ? 36 : 112, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative flex h-10 max-w-[calc(100vw-110px)] items-center overflow-hidden rounded-full border border-accent/70 bg-[#0d0d14]/95 px-3 shadow-accent backdrop-blur-xl"
          >
            <Search className="h-4 w-4 shrink-0 text-accent" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies..."
              aria-label="Search movies"
              className="w-full bg-transparent px-2.5 text-sm text-white placeholder-zinc-500 outline-none"
            />
            {loading ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" />
            ) : (
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.form>
        )}
      </AnimatePresence>

      {/* Instant results dropdown */}
      <AnimatePresence>
        {expanded && query.trim().length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="glass-panel absolute right-0 top-12 z-50 w-[min(92vw,360px)] overflow-hidden rounded-2xl shadow-2xl"
          >
            {!configured ? (
              <div className="p-4 text-xs text-zinc-300">
                Add <code className="text-accent">TMDB_API_KEY</code> to{" "}
                <code className="text-zinc-200">.env.local</code> to enable live
                movie search.
              </div>
            ) : loading && results.length === 0 ? (
              <div className="flex items-center gap-2 p-4 text-sm text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
                Searching movies...
              </div>
            ) : results.length === 0 ? (
              <div className="p-4 text-sm text-zinc-400">
                No movies found for &ldquo;{query.trim()}&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {results.map((movie) => {
                  const poster = getTmdbImageUrl(movie.posterPath, "w185");
                  return (
                    <Link
                      key={movie.id}
                      href={`/movie/${movie.id}`}
                      onClick={closeSearch}
                      className="flex items-center gap-3 p-2.5 transition-colors hover:bg-white/5"
                    >
                      <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md bg-zinc-900">
                        {poster ? (
                          <Image
                            src={poster}
                            alt={movie.title}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-600">
                            N/A
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {movie.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-400">
                          <span>{getReleaseYear(movie.releaseDate)}</span>
                          <span>•</span>
                          <span>{getLanguageLabel(movie.originalLanguage)}</span>
                          {movie.voteAverage > 0 && (
                            <>
                              <span>•</span>
                              <span className="inline-flex items-center gap-0.5 text-amber-300">
                                <Star className="h-3 w-3 fill-amber-300" />
                                {movie.voteAverage.toFixed(1)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex w-full items-center justify-center gap-1.5 bg-white/[0.03] py-2.5 text-xs font-medium text-accent hover:bg-accent/10 transition-colors"
                >
                  View all results &amp; filters
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
