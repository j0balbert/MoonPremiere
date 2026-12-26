import { NextRequest, NextResponse } from "next/server";
import { getBoxOfficeRankings } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tf = searchParams.get("timeframe");
  const timeframe = tf === "week" || tf === "all" ? tf : "year";
  const language = searchParams.get("language") || "";

  const data = await getBoxOfficeRankings({ timeframe, language });
  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
