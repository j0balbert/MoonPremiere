export function toISODate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysUTC(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/**
 * Formats an ISO date string like "2026-12-25" for Indian audiences (e.g. "25 Dec 2026").
 * Returns "Not announced" whenever a date is absent or invalid — never guesses.
 */
export function formatReleaseDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Not announced";
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return "Not announced";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function getReleaseYear(dateStr: string | null | undefined): string {
  if (!dateStr || dateStr.length < 4) return "TBA";
  const year = dateStr.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : "TBA";
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "Not announced";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function isFutureDate(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(target.getTime())) return false;
  const todayStr = toISODate(new Date());
  const today = new Date(`${todayStr}T00:00:00Z`);
  return target.getTime() > today.getTime();
}
