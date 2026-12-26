"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import type {
  QuizDifficulty,
  QuizMode,
  QuizQuestion,
  QuizResponse,
  QuizScoreEntry,
} from "@/lib/types";
import { SetupBanner } from "@/components/SetupBanner";

const SCORES_KEY = "moonpremiere_quiz_scores_v1";
const STREAK_KEY = "moonpremiere_quiz_streak_v1";
const LAST_PLAYED_KEY = "moonpremiere_quiz_last_day_v1";

const MODE_LABELS: Array<{ id: QuizMode | "mixed"; label: string }> = [
  { id: "mixed", label: "Daily Mix" },
  { id: "poster", label: "Poster" },
  { id: "actor", label: "Actor" },
  { id: "image", label: "Scene" },
  { id: "tagline", label: "Tagline" },
  { id: "emoji", label: "Emoji" },
  { id: "soundtrack", label: "Score" },
];

const DIFF_CONFIG: Record<
  QuizDifficulty,
  { label: string; seconds: number; multiplier: number }
> = {
  easy: { label: "Easy", seconds: 20, multiplier: 1 },
  medium: { label: "Medium", seconds: 15, multiplier: 1.5 },
  hard: { label: "Hard", seconds: 12, multiplier: 2 },
};

export default function QuizPage() {
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("medium");
  const [mode, setMode] = useState<QuizMode | "mixed">("mixed");
  const [daily, setDaily] = useState(true);
  const [practiceSeed, setPracticeSeed] = useState(0);

  const [quizData, setQuizData] = useState<QuizResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DIFF_CONFIG.medium.seconds);
  const [finished, setFinished] = useState(false);

  const [streak, setStreak] = useState(0);
  const [localScores, setLocalScores] = useState<QuizScoreEntry[]>([]);
  const [globalScores, setGlobalScores] = useState<QuizScoreEntry[]>([]);
  const [globalEnabled, setGlobalEnabled] = useState(false);
  const [playerName, setPlayerName] = useState("Cinephile");
  const [scoreSaved, setScoreSaved] = useState(false);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  // Hydrate streak & local leaderboard
  useEffect(() => {
    try {
      const s = Number(localStorage.getItem(STREAK_KEY) || "0");
      if (Number.isFinite(s)) setStreak(s);
      const savedName = localStorage.getItem("moonpremiere_player_name");
      if (savedName) setPlayerName(savedName);
      const raw = localStorage.getItem(SCORES_KEY);
      if (raw) {
        const list = JSON.parse(raw) as QuizScoreEntry[];
        if (Array.isArray(list)) setLocalScores(list);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loadLeaderboard = useCallback((dateKey?: string) => {
    const qs = dateKey ? `?dateKey=${encodeURIComponent(dateKey)}` : "";
    fetch(`/api/quiz/leaderboard${qs}`)
      .then((r) => r.json())
      .then((res: { configured?: boolean; entries?: QuizScoreEntry[] }) => {
        setGlobalEnabled(Boolean(res.configured));
        if (Array.isArray(res.entries)) setGlobalScores(res.entries);
      })
      .catch(() => {});
  }, []);

  // Load quiz questions
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFinished(false);
    setCurrentIdx(0);
    setSelectedId(null);
    setScore(0);
    setCorrectCount(0);
    setScoreSaved(false);
    setTimeLeft(DIFF_CONFIG[difficulty].seconds);

    const sp = new URLSearchParams({
      difficulty,
      mode,
      daily: String(daily),
    });
    if (!daily) sp.set("seed", String(practiceSeed));

    fetch(`/api/quiz?${sp.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<QuizResponse>)
      .then((data) => {
        setQuizData(data);
        loadLeaderboard(data.dateKey);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setQuizData({
            configured: true,
            dateKey: new Date().toISOString().slice(0, 10),
            isDaily: daily,
            difficulty,
            mode,
            questions: [],
            error: "Could not load quiz questions.",
          });
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [difficulty, mode, daily, practiceSeed, loadLeaderboard]);

  const currentQuestion: QuizQuestion | null =
    quizData?.questions[currentIdx] ?? null;

  // Countdown timer per question
  useEffect(() => {
    if (loading || finished || !currentQuestion || selectedId !== null) return;
    if (timeLeft <= 0) {
      setSelectedId("timeout");
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [loading, finished, currentQuestion, selectedId, timeLeft]);

  const handleAnswer = (optionId: string) => {
    if (!currentQuestion || selectedId !== null) return;
    setSelectedId(optionId);
    if (optionId === currentQuestion.correctOptionId) {
      const timeBonus = Math.round(timeLeft * 5);
      const pts = Math.round((100 + timeBonus) * DIFF_CONFIG[difficulty].multiplier);
      setScore((s) => s + pts);
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (!quizData) return;
    if (currentIdx + 1 >= quizData.questions.length) {
      setFinished(true);
      // Update daily streak once per day
      if (daily) {
        try {
          const last = localStorage.getItem(LAST_PLAYED_KEY);
          const todayKey = quizData.dateKey;
          if (last !== todayKey) {
            const nextStreak = streak + 1;
            setStreak(nextStreak);
            localStorage.setItem(STREAK_KEY, String(nextStreak));
            localStorage.setItem(LAST_PLAYED_KEY, todayKey);
          }
        } catch {
          // Ignore storage errors
        }
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedId(null);
    setTimeLeft(DIFF_CONFIG[difficulty].seconds);
  };

  const saveScore = async () => {
    if (!quizData || scoreSaved) return;
    const cleanName = playerName.trim() || "Cinephile";
    const entry: QuizScoreEntry = {
      id: `local-${Date.now()}`,
      name: cleanName,
      score,
      correctCount,
      totalQuestions: quizData.questions.length,
      difficulty,
      dateKey: quizData.dateKey,
      streak,
      createdAt: Date.now(),
      source: "local",
    };

    try {
      localStorage.setItem("moonpremiere_player_name", cleanName);
      const next = [entry, ...localScores]
        .sort((a, b) => b.score - a.score)
        .slice(0, 15);
      setLocalScores(next);
      localStorage.setItem(SCORES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }

    if (globalEnabled) {
      await fetch("/api/quiz/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          score,
          correctCount,
          totalQuestions: quizData.questions.length,
          difficulty,
          dateKey: quizData.dateKey,
          streak,
        }),
      }).catch(() => {});
      loadLeaderboard(quizData.dateKey);
    }

    setScoreSaved(true);
  };

  const handleShare = async () => {
    if (!quizData) return;
    const text = `Moon Premiere Daily Quiz (${quizData.dateKey}) — I scored ${score} pts (${correctCount}/${quizData.questions.length}) on ${difficulty.toUpperCase()}! Streak: ${streak} day${streak === 1 ? "" : "s"}. Play at ${window.location.origin}/quiz`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Moon Premiere Daily Quiz", text });
        return;
      } catch {
        // User cancelled or share unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setShareMsg("Score copied to clipboard!");
      window.setTimeout(() => setShareMsg(null), 2500);
    } catch {
      setShareMsg("Copy failed — screenshot your score!");
    }
  };

  if (quizData && (!quizData.configured || quizData.error)) {
    return <SetupBanner error={quizData.error} />;
  }

  const board = globalEnabled && globalScores.length > 0 ? globalScores : localScores;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <Sparkles className="h-7 w-7 text-accent" />
            Daily Movie <span className="text-accent">Quiz</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Powered by live TMDB posters, portraits, backdrops, taglines, emoji
            hints &amp; music composers.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 font-semibold text-amber-300">
            <Flame className="h-4 w-4" />
            {streak} day streak
          </span>
        </div>
      </div>

      {/* Mode & Difficulty Controls */}
      <div className="glass-panel mb-6 space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {MODE_LABELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                  mode === m.id
                    ? "border-accent bg-accent text-white"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["easy", "medium", "hard"] as QuizDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                  difficulty === d
                    ? "border-accent/60 bg-accent/20 text-accent-bright"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                }`}
              >
                {DIFF_CONFIG[d].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDaily(true)}
            className={`rounded-lg px-3 py-1 font-medium transition-colors ${
              daily ? "bg-white/15 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            Daily Challenge ({quizData?.dateKey ?? "Today"})
          </button>
          <button
            type="button"
            onClick={() => {
              setDaily(false);
              setPracticeSeed((s) => s + 1);
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 font-medium transition-colors ${
              !daily ? "bg-white/15 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            New Practice Set
          </button>
        </div>
      </div>

      {/* Main Quiz Arena */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Preparing today&apos;s movie challenge...
        </div>
      ) : finished && quizData ? (
        <div className="glass-panel rounded-2xl p-6 text-center sm:p-10">
          <Trophy className="mx-auto mb-3 h-12 w-12 text-amber-300" />
          <h2 className="font-display text-3xl font-bold text-white">
            Final Score: <span className="text-accent-bright">{score}</span>
          </h2>
          <p className="mt-2 text-sm text-zinc-300">
            You answered <strong>{correctCount}</strong> out of{" "}
            <strong>{quizData.questions.length}</strong> correctly on{" "}
            <strong className="uppercase">{difficulty}</strong> mode.
          </p>

          {/* Save to Leaderboard */}
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={28}
              placeholder="Your name"
              className="h-10 flex-1 rounded-xl border border-white/15 bg-black/60 px-3 text-sm text-white outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={saveScore}
              disabled={scoreSaved}
              className="h-10 rounded-xl bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-bright disabled:opacity-60"
            >
              {scoreSaved ? "Saved!" : "Save Score"}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl border border-accent/50 bg-accent/15 px-5 py-2.5 text-sm font-semibold text-accent-bright hover:bg-accent hover:text-white transition-colors"
            >
              <Share2 className="h-4 w-4" />
              Share Score
            </button>
            <button
              type="button"
              onClick={() => {
                setDaily(false);
                setPracticeSeed((s) => s + 1);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:border-accent/50"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
          {shareMsg && (
            <p className="mt-3 text-xs text-emerald-400">{shareMsg}</p>
          )}
        </div>
      ) : currentQuestion && quizData ? (
        <div className="glass-panel rounded-2xl p-5 sm:p-7">
          {/* Progress & Timer */}
          <div className="mb-5 flex items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-zinc-300">
              Question {currentIdx + 1} / {quizData.questions.length}
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 uppercase tracking-wider text-zinc-300">
              {currentQuestion.mode}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-display text-sm font-bold tabular-nums ${
                timeLeft <= 5 ? "text-red-400" : "text-accent-bright"
              }`}
            >
              <Clock className="h-4 w-4" />
              {timeLeft}s
            </span>
          </div>

          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            {currentQuestion.prompt}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">{currentQuestion.hint}</p>

          {/* Visual or Text Clue */}
          {currentQuestion.imageUrl && (
            <div className="relative mx-auto my-5 overflow-hidden rounded-xl border border-white/10 bg-black">
              <div
                className={`relative mx-auto ${
                  currentQuestion.mode === "image"
                    ? "aspect-video max-w-lg"
                    : "aspect-[2/3] max-w-[200px]"
                }`}
              >
                <Image
                  src={currentQuestion.imageUrl}
                  alt="Quiz visual clue"
                  fill
                  sizes="(max-width: 640px) 90vw, 480px"
                  className="object-cover transition-all duration-500"
                  style={{
                    filter:
                      selectedId === null && (currentQuestion.blurAmount ?? 0) > 0
                        ? `blur(${currentQuestion.blurAmount}px)`
                        : "none",
                  }}
                />
              </div>
            </div>
          )}

          {currentQuestion.clueText && (
            <div className="my-5 rounded-xl border border-white/10 bg-black/50 px-6 py-7 text-center">
              <p
                className={
                  currentQuestion.mode === "emoji"
                    ? "text-4xl tracking-widest sm:text-5xl"
                    : "font-display text-lg italic text-white sm:text-2xl"
                }
              >
                {currentQuestion.clueText}
              </p>
            </div>
          )}

          {/* Multiple Choice Options */}
          <div className="grid gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedId === opt.id;
              const isCorrect = opt.id === currentQuestion.correctOptionId;
              const showResult = selectedId !== null;

              let btnClass =
                "border-white/10 bg-white/[0.04] text-zinc-100 hover:border-accent/55 hover:bg-accent/10";
              if (showResult && isCorrect) {
                btnClass = "border-emerald-500 bg-emerald-500/20 text-emerald-200";
              } else if (showResult && isSelected && !isCorrect) {
                btnClass = "border-red-500 bg-red-500/20 text-red-200";
              } else if (showResult) {
                btnClass = "border-white/5 bg-white/[0.02] text-zinc-500";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleAnswer(opt.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${btnClass}`}
                >
                  <span>{opt.label}</span>
                  {showResult && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Next */}
          {selectedId !== null && (
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-white/10 bg-black/45 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-zinc-300">
                <p className="font-semibold text-white">
                  {selectedId === currentQuestion.correctOptionId
                    ? "Correct!"
                    : selectedId === "timeout"
                      ? "Time's up!"
                      : "Not quite!"}
                </p>
                <p className="mt-0.5 text-zinc-400">
                  {currentQuestion.explanation}
                </p>
                {currentQuestion.movieId && (
                  <Link
                    href={`/movie/${currentQuestion.movieId}`}
                    className="mt-1 inline-block text-accent-bright hover:underline"
                  >
                    Open movie details →
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="w-fit shrink-0 rounded-xl bg-accent px-5 py-2 text-xs font-semibold text-white hover:bg-accent-bright"
              >
                {currentIdx + 1 >= quizData.questions.length
                  ? "See Results"
                  : "Next Question"}
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* Daily Leaderboard */}
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <Trophy className="h-5 w-5 text-amber-300" />
            {globalEnabled ? "Global Leaderboard" : "Your Best Scores (Local)"}
          </h2>
          <span className="text-[11px] text-zinc-500">
            {globalEnabled
              ? "Synced via Supabase"
              : "Connect Supabase to share scores globally"}
          </span>
        </div>

        {board.length === 0 ? (
          <div className="cinema-card rounded-2xl p-6 text-sm text-zinc-400">
            Finish a quiz and click <strong>Save Score</strong> to appear on the
            leaderboard!
          </div>
        ) : (
          <div className="cinema-card divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
            {board.slice(0, 10).map((entry, idx) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 font-display font-bold text-zinc-500">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-white">{entry.name}</p>
                    <p className="text-[11px] text-zinc-400">
                      {entry.correctCount}/{entry.totalQuestions} •{" "}
                      {entry.difficulty.toUpperCase()} • {entry.dateKey}
                    </p>
                  </div>
                </div>
                <span className="font-display text-lg font-bold text-accent-bright">
                  {entry.score}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
