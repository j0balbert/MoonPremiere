import { NextRequest, NextResponse } from "next/server";
import { getPersonalizedRecommendations } from "@/lib/tmdb";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      genreIds?: unknown;
      languages?: unknown;
      excludeIds?: unknown;
      seedIds?: unknown;
    };

    const genreIds = Array.isArray(body.genreIds)
      ? body.genreIds.map(Number).filter(Number.isFinite)
      : [];
    const languages = Array.isArray(body.languages)
      ? body.languages.filter((x): x is string => typeof x === "string")
      : [];
    const excludeIds = Array.isArray(body.excludeIds)
      ? body.excludeIds.map(Number).filter(Number.isFinite)
      : [];
    const seedIds = Array.isArray(body.seedIds)
      ? body.seedIds.map(Number).filter(Number.isFinite)
      : [];

    const data = await getPersonalizedRecommendations({
      genreIds,
      languages,
      excludeIds,
      seedIds,
    });

    return NextResponse.json(data, { status: data.error ? 502 : 200 });
  } catch {
    return NextResponse.json(
      { configured: true, results: [], topGenres: [], topLanguages: [], error: "Invalid request body." },
      { status: 400 }
    );
  }
}
