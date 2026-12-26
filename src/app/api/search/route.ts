import { NextRequest, NextResponse } from "next/server";
import { searchMovies } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const pageRaw = Number(searchParams.get("page") || "1");
  const page = Number.isFinite(pageRaw) ? pageRaw : 1;
  const modeRaw = searchParams.get("mode");
  const mode =
    modeRaw === "actor" || modeRaw === "director" ? modeRaw : "movie";

  const data = await searchMovies({
    query: searchParams.get("q") || undefined,
    mode,
    language: searchParams.get("language") || undefined,
    genre: searchParams.get("genre") || undefined,
    platform: searchParams.get("platform") || undefined,
    year: searchParams.get("year") || undefined,
    page,
  });

  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
