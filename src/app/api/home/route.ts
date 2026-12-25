import { NextResponse } from "next/server";
import { getHomeFeedData } from "@/lib/tmdb";

export async function GET() {
  const data = await getHomeFeedData();
  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
