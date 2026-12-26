"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Film,
  List,
  Loader2,
  Tv,
} from "lucide-react";
import {
  SUPPORTED_LANGUAGES,
  getLanguageLabel,
  getTmdbImageUrl,
} from "@/lib/constants";
import { addDaysUTC, formatReleaseDate, toISODate } from "@/lib/dates";
import type { CalendarMovie, CalendarResponse } from "@/lib/types";
import { SetupBanner } from "@/components/SetupBanner";

type ViewMode = "month" | "week" | "list";
type ReleaseFilter = "all" | "theatre" | "ott";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const [view, setView] = useState<ViewMode>("month");
  const [releaseFilter, setReleaseFilter] = useState<ReleaseFilter>("all");
  const [language, setLanguage] = useState("");
  const [cursorDate, setCursorDate] = useState(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const [items, setItems] = useState<CalendarMovie[]>([]);
  const [today, setToday] = useState(() => toISODate(new Date()));
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const range = useMemo(() => {
    const year = cursorDate.getUTCFullYear();
    const month = cursorDate.getUTCMonth();
    const start = new Date(Date.UTC(year, month, 1));
    const end = new Date(Date.UTC(year, month + 1, 0));
    return {
      year,
      month,
      startISO: toISODate(start),
      endISO: toISODate(end),
      daysInMonth: end.getUTCDate(),
      firstWeekday: start.getUTCDay(),
      label: new Intl.DateTimeFormat("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(start),
    };
  }, [cursorDate]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(undefined);

    const sp = new URLSearchParams({
      start: range.startISO,
      end: range.endISO,
      type: releaseFilter,
    });
    if (language) sp.set("language", language);

    fetch(`/api/calendar?${sp.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<CalendarResponse>)
      .then((data) => {
        setConfigured(data.configured);
        setError(data.error);
        setToday(data.today || toISODate(new Date()));
        setItems(data.items ?? []);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setError("Could not load calendar data.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [range.startISO, range.endISO, releaseFilter, language]);

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarMovie[]>();
    for (const item of items) {
      const list = map.get(item.calendarDate) ?? [];
      list.push(item);
      map.set(item.calendarDate, list);
    }
    return map;
  }, [items]);

  const todaysReleases = useMemo(() => byDate.get(today) ?? [], [byDate, today]);

  // Weekly slice anchored around today if in same month, otherwise first 7 days of month
  const weekDays = useMemo(() => {
    const anchor =
      today >= range.startISO && today <= range.endISO
        ? new Date(`${today}T00:00:00Z`)
        : new Date(`${range.startISO}T00:00:00Z`);
    const sunday = addDaysUTC(anchor, -anchor.getUTCDay());
    return Array.from({ length: 7 }).map((_, i) => toISODate(addDaysUTC(sunday, i)));
  }, [today, range.startISO, range.endISO]);

  const changeMonth = (delta: number) => {
    setSelectedDay(null);
    setCursorDate(
      (prev) => new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() + delta, 1))
    );
  };

  const jumpToToday = () => {
    const now = new Date();
    setCursorDate(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
    setSelectedDay(toISODate(now));
  };

  if (!configured) return <SetupBanner />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <CalendarDays className="h-7 w-7 text-accent" />
            Release <span className="text-accent">Calendar</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track confirmed theatrical and OTT release dates across India.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex w-fit items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(
            [
              { id: "month", label: "Monthly", icon: CalendarDays },
              { id: "week", label: "Weekly", icon: Film },
              { id: "list", label: "List", icon: List },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setView(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  view === t.id
                    ? "bg-accent text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Month Switcher */}
      <div className="glass-panel mb-6 space-y-4 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:border-accent/50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="min-w-[160px] text-center font-display text-lg font-bold text-white">
              {range.label}
            </h2>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:border-accent/50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={jumpToToday}
              className="ml-1 rounded-lg border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent-bright hover:bg-accent hover:text-white transition-colors"
            >
              Today
            </button>
          </div>

          {/* Release Type Filter */}
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "all", label: "All Releases" },
                { id: "theatre", label: "Theatre" },
                { id: "ott", label: "OTT" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReleaseFilter(opt.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  releaseFilter === opt.id
                    ? "border-accent bg-accent text-white"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Language Pills */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { code: "", label: "All Languages" },
            ...SUPPORTED_LANGUAGES.map((l) => ({ code: l.code, label: l.label })),
            { code: "other", label: "Other" },
          ].map((lang) => (
            <button
              key={lang.label}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                language === lang.code
                  ? "border-accent bg-accent/20 text-accent-bright"
                  : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Today's Releases Highlight */}
      {todaysReleases.length > 0 && (
        <section className="mb-8 rounded-2xl border border-accent/35 bg-accent/[0.07] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">
              Releasing Today — {formatReleaseDate(today)}
            </h3>
            <span className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {todaysReleases.length} Title{todaysReleases.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {todaysReleases.map((m) => (
              <CalendarMovieRow key={`today-${m.id}-${m.releaseType}`} movie={m} />
            ))}
          </div>
        </section>
      )}

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-200">
          {error}
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Loading {range.label} releases from TMDB...
        </div>
      ) : view === "month" ? (
        <>
          {/* Monthly Grid */}
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[680px] rounded-2xl border border-white/10 bg-surface p-3">
              <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="py-1.5">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: range.firstWeekday }).map((_, idx) => (
                  <div key={`pad-${idx}`} className="min-h-[96px] rounded-xl bg-black/25" />
                ))}
                {Array.from({ length: range.daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const iso = `${range.year}-${String(range.month + 1).padStart(
                    2,
                    "0"
                  )}-${String(day).padStart(2, "0")}`;
                  const dayMovies = byDate.get(iso) ?? [];
                  const isToday = iso === today;
                  const isSelected = iso === selectedDay;

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDay(iso === selectedDay ? null : iso)}
                      className={`flex min-h-[98px] flex-col rounded-xl border p-2 text-left transition-colors ${
                        isToday
                          ? "border-accent bg-accent/15"
                          : isSelected
                            ? "border-accent/60 bg-white/[0.06]"
                            : "border-white/[0.06] bg-black/35 hover:border-white/20"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span
                          className={`text-xs font-bold ${
                            isToday ? "text-accent-bright" : "text-zinc-300"
                          }`}
                        >
                          {day}
                        </span>
                        {isToday && (
                          <span className="rounded bg-accent px-1 py-0.5 text-[8px] font-bold uppercase text-white">
                            Today
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        {dayMovies.slice(0, 2).map((m) => (
                          <div
                            key={`${m.id}-${m.releaseType}`}
                            className="flex items-center gap-1 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-100"
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                m.releaseType === "ott" ? "bg-emerald-400" : "bg-accent"
                              }`}
                            />
                            <span className="truncate">{m.title}</span>
                          </div>
                        ))}
                        {dayMovies.length > 2 && (
                          <p className="pl-1 text-[9px] font-medium text-accent-bright">
                            +{dayMovies.length - 2} more
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Day Drawer */}
          {selectedDay && (
            <section className="mt-6 rounded-2xl border border-white/10 bg-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Releases on {formatReleaseDate(selectedDay)}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              {(byDate.get(selectedDay) ?? []).length === 0 ? (
                <p className="text-sm text-zinc-400">
                  No confirmed releases listed on TMDB for this date.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(byDate.get(selectedDay) ?? []).map((m) => (
                    <CalendarMovieRow key={`sel-${m.id}-${m.releaseType}`} movie={m} />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      ) : view === "week" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {weekDays.map((iso) => {
            const list = byDate.get(iso) ?? [];
            const isToday = iso === today;
            return (
              <div
                key={iso}
                className={`rounded-2xl border p-3 ${
                  isToday
                    ? "border-accent bg-accent/10"
                    : "border-white/10 bg-surface"
                }`}
              >
                <p
                  className={`mb-2 text-xs font-bold ${
                    isToday ? "text-accent-bright" : "text-zinc-300"
                  }`}
                >
                  {formatReleaseDate(iso)}
                  {isToday ? " • Today" : ""}
                </p>
                {list.length === 0 ? (
                  <p className="text-[11px] text-zinc-500">No releases</p>
                ) : (
                  <div className="space-y-2">
                    {list.map((m) => (
                      <CalendarMovieRow
                        key={`wk-${m.id}-${m.releaseType}`}
                        movie={m}
                        compact
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : items.length === 0 ? (
        <div className="cinema-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No confirmed releases found for these filters in {range.label}.
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(byDate.entries()).map(([iso, list]) => (
            <section key={iso}>
              <div className="mb-3 flex items-center gap-2">
                <h3
                  className={`font-display text-base font-bold ${
                    iso === today ? "text-accent-bright" : "text-white"
                  }`}
                >
                  {formatReleaseDate(iso)}
                </h3>
                {iso === today && (
                  <span className="rounded bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    Today
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((m) => (
                  <CalendarMovieRow key={`ls-${m.id}-${m.releaseType}`} movie={m} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent" />
          Theatrical Release
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          OTT / Digital Release
        </span>
        <span className="text-zinc-500">
          Only confirmed TMDB release dates are shown — never guessed.
        </span>
      </div>
    </div>
  );
}

function CalendarMovieRow({
  movie,
  compact = false,
}: {
  movie: CalendarMovie;
  compact?: boolean;
}) {
  const poster = getTmdbImageUrl(movie.posterPath, "w185");
  return (
    <Link
      href={`/movie/${movie.id}`}
      className={`group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/40 p-2.5 transition-colors hover:border-accent/50 ${
        compact ? "flex-col items-start gap-2" : ""
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg bg-zinc-900 ${
          compact ? "aspect-[2/3] w-full" : "h-16 w-11"
        }`}
      >
        {poster ? (
          <Image
            src={poster}
            alt={movie.title}
            fill
            sizes="120px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[9px] text-zinc-600">
            N/A
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 w-full">
        <p className="truncate text-xs font-semibold text-white group-hover:text-accent-bright sm:text-sm">
          {movie.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400">
          <span className="inline-flex items-center gap-1 rounded bg-white/[0.06] px-1.5 py-0.5 font-medium text-zinc-200">
            {movie.releaseType === "ott" ? (
              <Tv className="h-2.5 w-2.5 text-emerald-400" />
            ) : (
              <Film className="h-2.5 w-2.5 text-accent" />
            )}
            {movie.releaseType === "ott" ? "OTT" : "Theatre"}
          </span>
          <span>{getLanguageLabel(movie.originalLanguage)}</span>
        </div>
        {!compact && (
          <p className="mt-0.5 text-[10px] text-zinc-500">
            {formatReleaseDate(movie.calendarDate)}
          </p>
        )}
      </div>
    </Link>
  );
}
