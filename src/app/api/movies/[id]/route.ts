import { NextRequest, NextResponse } from "next/server";
import { getMovieDetails, isTmdbConfigured } from "@/lib/tmdb";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isTmdbConfigured()) {
    return NextResponse.json(
      { configured: false, error: "TMDB API key not configured." },
      { status: 503 }
    );
  }
  const { id } = await context.params;
  const movieId = Number(id);
  const country = request.nextUrl.searchParams.get("country") || undefined;

  if (!Number.isFinite(movieId) || movieId <= 0) {
    return NextResponse.json({ error: "Invalid movie ID." }, { status: 400 });
  }
  try {
    const movie = await getMovieDetails(movieId, country);
    if (!movie) {
      return NextResponse.json({ error: "Movie not found." }, { status: 404 });
    }
    return NextResponse.json(movie);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to fetch movie details." },
      { status: 502 }
    );
  }
}
