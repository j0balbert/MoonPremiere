import type { AccentName, Genre, SupportedLanguageCode } from "./types";

export const DEFAULT_REGION = "IN";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const ACCENT_NAMES: AccentName[] = ["red", "blue", "green"];

export const ACCENT_META: Record<
  AccentName,
  { label: string; hex: string; brightHex: string; deepHex: string }
> = {
  red: {
    label: "Crimson",
    hex: "#ef4444",
    brightHex: "#fb7185",
    deepHex: "#991b1b",
  },
  blue: {
    label: "Cobalt",
    hex: "#3b82f6",
    brightHex: "#60a5fa",
    deepHex: "#1d4ed8",
  },
  green: {
    label: "Emerald",
    hex: "#22c55e",
    brightHex: "#4ade80",
    deepHex: "#15803d",
  },
};

export interface LanguageOption {
  code: SupportedLanguageCode;
  label: string;
  native: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "en", label: "English", native: "English" },
];

export const LANGUAGE_LABELS: Record<string, string> = {
  ml: "Malayalam",
  ta: "Tamil",
  hi: "Hindi",
  en: "English",
  te: "Telugu",
  kn: "Kannada",
  ja: "Japanese",
  ko: "Korean",
  fr: "French",
  es: "Spanish",
};

export interface PlatformFilterOption {
  key: string;
  label: string;
  /** TMDB watch provider IDs for India (region=IN). Combined with OR '|' in discover queries. */
  providerIds: number[];
  /** Case-insensitive substrings used to match provider names from TMDB watch/providers. */
  matchNames: string[];
}

/**
 * Common OTT platforms in India using TMDB/JustWatch provider IDs.
 * JioHotstar combines legacy Hotstar (122) and JioCinema (220) provider entries where TMDB has not yet merged them.
 */
export const INDIA_OTT_PLATFORMS: PlatformFilterOption[] = [
  {
    key: "netflix",
    label: "Netflix",
    providerIds: [8],
    matchNames: ["netflix"],
  },
  {
    key: "prime",
    label: "Prime Video",
    providerIds: [119, 9],
    matchNames: ["amazon prime video", "prime video"],
  },
  {
    key: "jiohotstar",
    label: "JioHotstar",
    providerIds: [122, 220, 2336],
    matchNames: ["jiohotstar", "hotstar", "jiocinema"],
  },
  {
    key: "zee5",
    label: "ZEE5",
    providerIds: [232],
    matchNames: ["zee5"],
  },
  {
    key: "sonyliv",
    label: "SonyLIV",
    providerIds: [237],
    matchNames: ["sony liv", "sonyliv"],
  },
  {
    key: "sunnxt",
    label: "Sun NXT",
    providerIds: [309],
    matchNames: ["sun nxt"],
  },
  {
    key: "aha",
    label: "aha",
    providerIds: [532],
    matchNames: ["aha"],
  },
  {
    key: "manoramamax",
    label: "ManoramaMAX",
    providerIds: [482],
    matchNames: ["manoramamax", "manorama max"],
  },
  {
    key: "appletv",
    label: "Apple TV+",
    providerIds: [350],
    matchNames: ["apple tv"],
  },
  {
    key: "lionsgate",
    label: "Lionsgate Play",
    providerIds: [561],
    matchNames: ["lionsgate"],
  },
];

export const FALLBACK_GENRES: Genre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

export function formatPlatformDisplayName(rawName: string): string {
  const lower = rawName.toLowerCase();
  if (lower.includes("hotstar") || lower.includes("jiocinema") || lower.includes("jiohotstar")) {
    return "JioHotstar";
  }
  if (lower === "amazon prime video" || lower === "amazon prime video with ads") {
    return "Prime Video";
  }
  return rawName;
}

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: "w185" | "w342" | "w500" | "w780" | "w1280" | "original" = "w500"
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getLanguageLabel(code: string | undefined): string {
  if (!code) return "Unknown";
  return LANGUAGE_LABELS[code.toLowerCase()] ?? code.toUpperCase();
}

export function getYearOptions(): number[] {
  const currentYear = new Date().getFullYear() + 1;
  const years: number[] = [];
  for (let y = currentYear; y >= 1985; y--) {
    years.push(y);
  }
  return years;
}
