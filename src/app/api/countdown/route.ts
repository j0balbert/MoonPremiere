import { NextResponse } from "next/server";
import { getCountdownMovies } from "@/lib/tmdb";

export async function GET() {
  const data = await getCountdownMovies();
  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
