import { NextRequest, NextResponse } from "next/server";
import { getReleaseCalendar } from "@/lib/tmdb";
import { addDaysUTC, toISODate } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const now = new Date();
  const defaultStart = toISODate(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  );
  const defaultEnd = toISODate(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0))
  );

  const startDate = searchParams.get("start") || defaultStart;
  const endDate = searchParams.get("end") || defaultEnd;
  const language = searchParams.get("language") || undefined;
  const typeParam = searchParams.get("type");
  const releaseType =
    typeParam === "theatre" || typeParam === "ott" ? typeParam : "all";

  // Guard invalid ranges softly
  const safeStart = /^\d{4}-\d{2}-\d{2}$/.test(startDate) ? startDate : defaultStart;
  const safeEnd = /^\d{4}-\d{2}-\d{2}$/.test(endDate)
    ? endDate
    : toISODate(addDaysUTC(now, 30));

  const data = await getReleaseCalendar({
    startDate: safeStart,
    endDate: safeEnd,
    language,
    releaseType,
  });

  return NextResponse.json(data, { status: data.error ? 502 : 200 });
}
