"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Sparkles, Trophy } from "lucide-react";

export function QuizTeaserCard() {
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);

  useEffect(() => {
    try {
      const s = Number(localStorage.getItem("moonpremiere_quiz_streak_v1") || "0");
      if (Number.isFinite(s)) setStreak(s);
      const raw = localStorage.getItem("moonpremiere_quiz_scores_v1");
      if (raw) {
        const list = JSON.parse(raw) as Array<{ score?: number }>;
        if (Array.isArray(list) && list.length > 0) {
          setBestScore(Math.max(...list.map((x) => Number(x.score) || 0)));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-r from-[#10101c] via-surface to-[#0c0d14] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-bright">
              <Sparkles className="h-3.5 w-3.5" />
              Daily Challenge
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Daily Movie Quiz
            </h2>
            <p className="text-sm text-zinc-300">
              Guess films from blurred posters, actors, backdrops, emoji hints,
              official taglines, and music composers. Build your streak and
              share your score!
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-amber-400" />
                Streak: <strong className="text-white">{streak} day{streak === 1 ? "" : "s"}</strong>
              </span>
              {bestScore !== null && (
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-accent-bright" />
                  Best score: <strong className="text-white">{bestScore}</strong>
                </span>
              )}
            </div>
          </div>

          <Link
            href="/quiz"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-bright"
          >
            Play Today&apos;s Quiz
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
