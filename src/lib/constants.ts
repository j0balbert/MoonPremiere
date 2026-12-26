import type { AccentName, Genre, SupportedLanguageCode } from "./types";

export const DEFAULT_REGION = "IN";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const ACCENT_NAMES: AccentName[] = ["purple", "blue", "red", "green"];

export const ACCENT_META: Record<
  AccentName,
  { label: string; hex: string; brightHex: string; deepHex: string }
> = {
  purple: {
    label: "Amethyst",
    hex: "#8b5cf6",
    brightHex: "#a78bfa",
    deepHex: "#5b21b6",
  },
  blue: {
    label: "Cobalt",
    hex: "#3b82f6",
    brightHex: "#60a5fa",
    deepHex: "#1d4ed8",
  },
  red: {
    label: "Crimson",
    hex: "#ef4444",
    brightHex: "#fb7185",
    deepHex: "#991b1b",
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
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
];

export const LANGUAGE_LABELS: Record<string, string> = {
  ml: "Malayalam",
  ta: "Tamil",
  te: "Telugu",
  hi: "Hindi",
  en: "English",
  kn: "Kannada",
  bn: "Bengali",
  mr: "Marathi",
  pa: "Punjabi",
  ja: "Japanese",
  ko: "Korean",
  fr: "French",
  es: "Spanish",
  zh: "Chinese",
};

export interface CountryOption {
  code: string;
  label: string;
  flag: string;
}

export const WATCH_COUNTRIES: CountryOption[] = [
  { code: "IN", label: "India", flag: "IN" },
  { code: "US", label: "United States", flag: "US" },
  { code: "GB", label: "United Kingdom", flag: "GB" },
  { code: "AE", label: "United Arab Emirates", flag: "AE" },
  { code: "CA", label: "Canada", flag: "CA" },
  { code: "AU", label: "Australia", flag: "AU" },
  { code: "SG", label: "Singapore", flag: "SG" },
];

export interface PlatformFilterOption {
  key: string;
  label: string;
  providerIds: number[];
  matchNames: string[];
}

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
    label: "Sony LIV",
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
    key: "manoramamax",
    label: "ManoramaMAX",
    providerIds: [482],
    matchNames: ["manoramamax", "manorama max"],
  },
  {
    key: "aha",
    label: "aha",
    providerIds: [532],
    matchNames: ["aha"],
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

export const GENRE_EMOJIS: Record<number, string> = {
  28: "💥",
  12: "🧭",
  16: "🎨",
  35: "😂",
  80: "🕵️",
  99: "📽️",
  18: "🎭",
  10751: "👨‍👩‍👧",
  14: "🪄",
  36: "🏛️",
  27: "👻",
  10402: "🎵",
  9648: "🧩",
  10749: "❤️",
  878: "🚀",
  53: "🔪",
  10752: "⚔️",
  37: "🤠",
};

export function formatPlatformDisplayName(rawName: string): string {
  const lower = rawName.toLowerCase();
  if (lower.includes("hotstar") || lower.includes("jiocinema") || lower.includes("jiohotstar")) {
    return "JioHotstar";
  }
  if (lower === "amazon prime video" || lower === "amazon prime video with ads") {
    return "Prime Video";
  }
  if (lower === "sony liv" || lower === "sonyliv") {
    return "Sony LIV";
  }
  return rawName;
}

export function getCountryName(code: string): string {
  const found = WATCH_COUNTRIES.find((c) => c.code === code.toUpperCase());
  return found?.label ?? code.toUpperCase();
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

export function formatUSD(amount: number | null | undefined): string {
  if (!amount || amount <= 0) return "Not reported";
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Rough display-only INR Crore estimate from TMDB USD figures (₹85/USD reference).
 * Always clearly labeled as an estimate — never presented as an official India gross.
 */
export function estimateInrCroreFromUsd(amountUSD: number | null | undefined): string | null {
  if (!amountUSD || amountUSD <= 0) return null;
  const inr = amountUSD * 85;
  const crores = inr / 10_000_000;
  if (crores >= 100) return `≈ ₹${Math.round(crores).toLocaleString("en-IN")} Cr`;
  return `≈ ₹${crores.toFixed(1)} Cr`;
}
