import { NextRequest, NextResponse } from "next/server";
import { getOttHubData } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const platform = searchParams.get("platform") || undefined;
  const language = searchParams.get("language") || undefined;

  const data = await getOttHubData({ platform, language });
  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
