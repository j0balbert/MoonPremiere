"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { MovieSummary, WatchlistItem } from "@/lib/types";

const STORAGE_KEY = "moonpremiere_watchlist_v1";
const LEGACY_STORAGE_KEY = "starreel_watchlist_v1";

interface WatchlistContextValue {
  items: WatchlistItem[];
  hydrated: boolean;
  isInWatchlist: (id: number) => boolean;
  isWatched: (id: number) => boolean;
  addMovie: (movie: MovieSummary) => void;
  removeMovie: (id: number) => void;
  toggleWatchlist: (movie: MovieSummary) => void;
  toggleWatched: (id: number, fallbackMovie?: MovieSummary) => void;
  clearWatchlist: () => void;
}

const WatchlistContext = createContext<WatchlistContextValue>({
  items: [],
  hydrated: false,
  isInWatchlist: () => false,
  isWatched: () => false,
  addMovie: () => {},
  removeMovie: () => {},
  toggleWatchlist: () => {},
  toggleWatched: () => {},
  clearWatchlist: () => {},
});

function toWatchlistItem(movie: MovieSummary, watched = false): WatchlistItem {
  const now = Date.now();
  return {
    id: movie.id,
    title: movie.title,
    posterPath: movie.posterPath,
    backdropPath: movie.backdropPath,
    releaseDate: movie.releaseDate,
    originalLanguage: movie.originalLanguage,
    genreIds: movie.genreIds ?? [],
    voteAverage: movie.voteAverage ?? 0,
    addedAt: now,
    watched,
    watchedAt: watched ? now : null,
  };
}

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ??
        localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (item): item is WatchlistItem =>
                item && typeof item.id === "number" && typeof item.title === "string"
            )
          );
        }
      }
    } catch {
      // Ignore invalid or blocked localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota or privacy mode errors
    }
  }, [items, hydrated]);

  const isInWatchlist = useCallback(
    (id: number) => items.some((item) => item.id === id),
    [items]
  );

  const isWatched = useCallback(
    (id: number) => items.some((item) => item.id === id && item.watched),
    [items]
  );

  const addMovie = useCallback((movie: MovieSummary) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === movie.id)) return prev;
      return [toWatchlistItem(movie, false), ...prev];
    });
  }, []);

  const removeMovie = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleWatchlist = useCallback((movie: MovieSummary) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === movie.id)) {
        return prev.filter((item) => item.id !== movie.id);
      }
      return [toWatchlistItem(movie, false), ...prev];
    });
  }, []);

  const toggleWatched = useCallback((id: number, fallbackMovie?: MovieSummary) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        const nextWatched = !existing.watched;
        return prev.map((item) =>
          item.id === id
            ? {
                ...item,
                watched: nextWatched,
                watchedAt: nextWatched ? Date.now() : null,
              }
            : item
        );
      }
      if (fallbackMovie) {
        return [toWatchlistItem(fallbackMovie, true), ...prev];
      }
      return prev;
    });
  }, []);

  const clearWatchlist = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<WatchlistContextValue>(
    () => ({
      items,
      hydrated,
      isInWatchlist,
      isWatched,
      addMovie,
      removeMovie,
      toggleWatchlist,
      toggleWatched,
      clearWatchlist,
    }),
    [
      items,
      hydrated,
      isInWatchlist,
      isWatched,
      addMovie,
      removeMovie,
      toggleWatchlist,
      toggleWatched,
      clearWatchlist,
    ]
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}
