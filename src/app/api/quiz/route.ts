import { NextRequest, NextResponse } from "next/server";
import { generateQuizQuestions } from "@/lib/tmdb";
import type { QuizDifficulty, QuizMode } from "@/lib/types";

const VALID_MODES = new Set<string>([
  "mixed",
  "poster",
  "actor",
  "image",
  "tagline",
  "emoji",
  "soundtrack",
]);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const diffRaw = searchParams.get("difficulty");
  const difficulty: QuizDifficulty =
    diffRaw === "easy" || diffRaw === "hard" ? diffRaw : "medium";
  const modeRaw = searchParams.get("mode") || "mixed";
  const mode = (VALID_MODES.has(modeRaw) ? modeRaw : "mixed") as QuizMode | "mixed";
  const daily = searchParams.get("daily") !== "false";
  const seedSuffix = searchParams.get("seed") || undefined;

  const data = await generateQuizQuestions({
    difficulty,
    mode,
    daily,
    seedSuffix,
  });

  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
