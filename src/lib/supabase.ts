import type { QuizDifficulty, QuizScoreEntry, VerifiedRegionalBoxOffice } from "./types";

function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  )
    .trim()
    .replace(/\/+$/, "");
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  ).trim();
  if (!url || !key) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseConfig());
}

/**
 * Fetches optional verified regional box office reports stored in Supabase.
 * Returns null cleanly when Supabase is not configured or no report exists for this movie.
 */
export async function fetchVerifiedRegionalBoxOffice(
  movieId: number
): Promise<VerifiedRegionalBoxOffice | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/box_office_reports?movie_id=eq.${movieId}&select=*&limit=1`,
      {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
        },
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<Record<string, string | null>>;
    const row = rows[0];
    if (!row) return null;

    const entry = (amountKey: string, statusKey: string) => {
      const amount = row[amountKey];
      const status = row[statusKey] as "reported" | "estimated" | "unverified" | null;
      if (!amount || !status) return undefined;
      return { amount, status };
    };

    return {
      openingDay: entry("opening_day_amount", "opening_day_status"),
      firstWeek: entry("first_week_amount", "first_week_status"),
      indiaCollection: entry("india_amount", "india_status"),
      keralaCollection: entry("kerala_amount", "kerala_status"),
      worldwideCollection: entry("worldwide_amount", "worldwide_status"),
      budget: entry("budget_amount", "budget_status"),
      verdict:
        row.verdict_label && row.verdict_status
          ? {
              label: row.verdict_label,
              status: row.verdict_status as "reported" | "estimated" | "unverified",
            }
          : undefined,
      source: row.source_name ?? undefined,
      updatedAt: row.updated_at ?? undefined,
    };
  } catch {
    return null;
  }
}

export async function fetchGlobalQuizLeaderboard(
  dateKey?: string
): Promise<QuizScoreEntry[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) return [];

  try {
    const filter = dateKey ? `&date_key=eq.${encodeURIComponent(dateKey)}` : "";
    const res = await fetch(
      `${cfg.url}/rest/v1/quiz_scores?select=*${filter}&order=score.desc,created_at.asc&limit=20`,
      {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      id: string;
      player_name: string;
      score: number;
      correct_count: number;
      total_questions: number;
      difficulty: QuizDifficulty;
      date_key: string;
      streak: number;
      created_at: string;
    }>;

    return rows.map((r) => ({
      id: r.id,
      name: r.player_name,
      score: r.score,
      correctCount: r.correct_count,
      totalQuestions: r.total_questions,
      difficulty: r.difficulty,
      dateKey: r.date_key,
      streak: r.streak ?? 0,
      createdAt: new Date(r.created_at).getTime(),
      source: "global",
    }));
  } catch {
    return [];
  }
}

export async function submitGlobalQuizScore(payload: {
  name: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  difficulty: QuizDifficulty;
  dateKey: string;
  streak: number;
}): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;

  try {
    const res = await fetch(`${cfg.url}/rest/v1/quiz_scores`, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        player_name: payload.name.slice(0, 32),
        score: payload.score,
        correct_count: payload.correctCount,
        total_questions: payload.totalQuestions,
        difficulty: payload.difficulty,
        date_key: payload.dateKey,
        streak: payload.streak,
      }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
