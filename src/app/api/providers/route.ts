import { NextRequest, NextResponse } from "next/server";
import { getMovieProvidersByCountry, isTmdbConfigured } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  if (!isTmdbConfigured()) {
    return NextResponse.json({ error: "TMDB not configured." }, { status: 503 });
  }
  const { searchParams } = request.nextUrl;
  const movieId = Number(searchParams.get("movieId"));
  const country = (searchParams.get("country") || "IN").toUpperCase();

  if (!Number.isFinite(movieId) || movieId <= 0 || !/^[A-Z]{2}$/.test(country)) {
    return NextResponse.json({ error: "Invalid parameters." }, { status: 400 });
  }

  try {
    const result = await getMovieProvidersByCountry(movieId, country);
    if (!result) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to fetch providers." },
      { status: 502 }
    );
  }
}
