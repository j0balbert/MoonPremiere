import { NextRequest, NextResponse } from "next/server";
import {
  fetchGlobalQuizLeaderboard,
  isSupabaseConfigured,
  submitGlobalQuizScore,
} from "@/lib/supabase";
import type { QuizDifficulty } from "@/lib/types";

export async function GET(request: NextRequest) {
  const dateKey = request.nextUrl.searchParams.get("dateKey") || undefined;
  const configured = isSupabaseConfigured();
  const entries = configured ? await fetchGlobalQuizLeaderboard(dateKey) : [];
  return NextResponse.json({ configured, entries });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ saved: false, reason: "supabase_not_configured" });
  }
  try {
    const body = (await request.json()) as {
      name?: string;
      score?: number;
      correctCount?: number;
      totalQuestions?: number;
      difficulty?: QuizDifficulty;
      dateKey?: string;
      streak?: number;
    };
    const name = String(body.name || "").trim().slice(0, 32);
    const score = Number(body.score);
    const correctCount = Number(body.correctCount);
    const totalQuestions = Number(body.totalQuestions);
    const difficulty =
      body.difficulty === "easy" || body.difficulty === "hard"
        ? body.difficulty
        : "medium";
    const dateKey = String(body.dateKey || "").slice(0, 10);
    const streak = Math.max(0, Number(body.streak) || 0);

    if (
      !name ||
      !Number.isFinite(score) ||
      !Number.isFinite(correctCount) ||
      !Number.isFinite(totalQuestions) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ) {
      return NextResponse.json({ saved: false, error: "Invalid score payload." }, { status: 400 });
    }

    const saved = await submitGlobalQuizScore({
      name,
      score,
      correctCount,
      totalQuestions,
      difficulty,
      dateKey,
      streak,
    });
    return NextResponse.json({ saved });
  } catch {
    return NextResponse.json({ saved: false, error: "Invalid JSON." }, { status: 400 });
  }
}
