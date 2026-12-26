import {
  DEFAULT_REGION,
  FALLBACK_GENRES,
  GENRE_EMOJIS,
  INDIA_OTT_PLATFORMS,
  SUPPORTED_LANGUAGES,
  formatPlatformDisplayName,
  getCountryName,
  getLanguageLabel,
  getTmdbImageUrl,
} from "./constants";
import { addDaysUTC, getReleaseYear, toISODate } from "./dates";
import { fetchVerifiedRegionalBoxOffice } from "./supabase";
import type {
  BoxOfficeResponse,
  CalendarMovie,
  CalendarResponse,
  CastMember,
  CountdownMovie,
  CountdownResponse,
  CountryProvidersResult,
  CrewMember,
  Genre,
  HomeFeedData,
  MovieDetails,
  MovieSummary,
  MovieTrailer,
  OttHubResponse,
  PersonSearchResult,
  QuizDifficulty,
  QuizMode,
  QuizQuestion,
  QuizResponse,
  RecommendationsResponse,
  SearchResponse,
  TrailerShowcaseItem,
  WatchProvider,
} from "./types";

// Official TMDB API endpoints: api.tmdb.org avoids DNS sinkholes on several Indian ISPs (e.g. Jio)
// where api.themoviedb.org may time out or be blocked.
const TMDB_BASE_URLS = [
  process.env.TMDB_API_BASE_URL?.trim().replace(/\/+$/, ""),
  "https://api.tmdb.org/3",
  "https://api.themoviedb.org/3",
].filter((url, idx, arr): url is string => Boolean(url) && arr.indexOf(url) === idx);

const SUPPORTED_LANG_PIPE = SUPPORTED_LANGUAGES.map((l) => l.code).join("|");
const SUPPORTED_LANG_SET = new Set<string>(
  SUPPORTED_LANGUAGES.map((l) => l.code)
);

function getTmdbCredentials(): {
  apiKey: string | null;
  readToken: string | null;
  region: string;
} {
  const apiKey = process.env.TMDB_API_KEY?.trim() || null;
  const readToken = process.env.TMDB_READ_ACCESS_TOKEN?.trim() || null;
  const region = (
    process.env.TMDB_DEFAULT_REGION?.trim() || DEFAULT_REGION
  ).toUpperCase();
  return {
    apiKey: apiKey && !apiKey.startsWith("your_") ? apiKey : null,
    readToken: readToken && !readToken.startsWith("your_") ? readToken : null,
    region,
  };
}

export function isTmdbConfigured(): boolean {
  const { apiKey, readToken } = getTmdbCredentials();
  return Boolean(apiKey || readToken);
}

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
  revalidate = 1800
): Promise<T> {
  const { apiKey, readToken } = getTmdbCredentials();
  if (!apiKey && !readToken) {
    throw new Error("TMDB_NOT_CONFIGURED");
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (readToken) {
    headers.Authorization = `Bearer ${readToken}`;
  }

  let lastError: Error | null = null;

  for (const baseUrl of TMDB_BASE_URLS) {
    const url = new URL(`${baseUrl}${endpoint}`);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") {
        url.searchParams.set(k, String(v));
      }
    }
    if (!readToken && apiKey) {
      url.searchParams.set("api_key", apiKey);
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url.toString(), {
          headers,
          next: { revalidate },
          signal: AbortSignal.timeout(10000),
        });

        if (!res.ok) {
          const body = await res.text().catch(() => "");
          throw Object.assign(
            new Error(`TMDB API ${res.status}: ${body.slice(0, 180)}`),
            { isHttpError: true }
          );
        }

        return (await res.json()) as T;
      } catch (err) {
        const errorObj = err as Error & {
          isHttpError?: boolean;
          cause?: { code?: string; message?: string };
        };
        if (errorObj.isHttpError) {
          throw errorObj;
        }
        const causeDetail = errorObj.cause?.code || errorObj.cause?.message;
        lastError = new Error(
          causeDetail ? `${errorObj.message} (${causeDetail})` : errorObj.message
        );
      }
    }
  }

  throw lastError ?? new Error("Unable to reach TMDB API.");
}

// Raw TMDB shapes
interface RawMovie {
  id: number;
  title?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string | null;
  original_language?: string;
  genre_ids?: number[];
  genres?: Genre[];
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  budget?: number;
  revenue?: number;
}

interface RawReleaseDatesResponse {
  results?: Array<{
    iso_3166_1: string;
    release_dates?: Array<{
      certification?: string;
      release_date?: string;
      type: number;
    }>;
  }>;
}

interface RawProviderItem {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

interface RawWatchProvidersResponse {
  results?: Record<
    string,
    {
      link?: string;
      flatrate?: RawProviderItem[];
      free?: RawProviderItem[];
      ads?: RawProviderItem[];
      rent?: RawProviderItem[];
      buy?: RawProviderItem[];
    }
  >;
}

interface RawMovieDetail extends RawMovie {
  runtime?: number | null;
  tagline?: string | null;
  status?: string;
  credits?: {
    cast?: Array<{
      id: number;
      name: string;
      character?: string;
      profile_path?: string | null;
    }>;
    crew?: Array<{
      id: number;
      name: string;
      job?: string;
      department?: string;
      profile_path?: string | null;
    }>;
  };
  videos?: {
    results?: Array<{
      key: string;
      name: string;
      site: string;
      type: string;
      official?: boolean;
      published_at?: string;
    }>;
  };
  release_dates?: RawReleaseDatesResponse;
  "watch/providers"?: RawWatchProvidersResponse;
  similar?: { results?: RawMovie[] };
}

function normalizeMovie(raw: RawMovie): MovieSummary {
  return {
    id: raw.id,
    title: raw.title || raw.original_title || "Untitled",
    originalTitle: raw.original_title || raw.title || "Untitled",
    overview: raw.overview || "",
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    releaseDate: raw.release_date || null,
    originalLanguage: raw.original_language || "en",
    genreIds: raw.genre_ids ?? raw.genres?.map((g) => g.id) ?? [],
    voteAverage: typeof raw.vote_average === "number" ? raw.vote_average : 0,
    voteCount: typeof raw.vote_count === "number" ? raw.vote_count : 0,
    popularity: typeof raw.popularity === "number" ? raw.popularity : 0,
    budget: raw.budget && raw.budget > 0 ? raw.budget : null,
    revenue: raw.revenue && raw.revenue > 0 ? raw.revenue : null,
  };
}

function extractRegionDates(
  releaseDates: RawReleaseDatesResponse | undefined,
  region: string
): {
  theatreDate: string | null;
  ottDate: string | null;
  certification: string | null;
} {
  const entry = releaseDates?.results?.find(
    (r) => r.iso_3166_1?.toUpperCase() === region.toUpperCase()
  );
  if (!entry?.release_dates?.length) {
    return { theatreDate: null, ottDate: null, certification: null };
  }

  const items = entry.release_dates;

  const theatricalFull = items
    .filter((d) => d.type === 3 && d.release_date)
    .map((d) => d.release_date!.slice(0, 10))
    .sort();
  const theatricalLimited = items
    .filter((d) => d.type === 2 && d.release_date)
    .map((d) => d.release_date!.slice(0, 10))
    .sort();

  const digital = items
    .filter((d) => d.type === 4 && d.release_date)
    .map((d) => d.release_date!.slice(0, 10))
    .sort();

  const cert =
    items
      .find((d) => d.certification && d.certification.trim().length > 0)
      ?.certification?.trim() || null;

  return {
    theatreDate: theatricalFull[0] ?? theatricalLimited[0] ?? null,
    ottDate: digital[0] ?? null,
    certification: cert,
  };
}

function extractRegionProviders(
  providersResp: RawWatchProvidersResponse | undefined,
  region: string
): { providers: WatchProvider[]; link: string | null } {
  const regionData = providersResp?.results?.[region.toUpperCase()];
  if (!regionData) return { providers: [], link: null };

  const orderedTypes: Array<WatchProvider["type"]> = [
    "flatrate",
    "free",
    "ads",
    "rent",
    "buy",
  ];
  const seen = new Set<string>();
  const providers: WatchProvider[] = [];

  for (const type of orderedTypes) {
    const list = regionData[type];
    if (!Array.isArray(list)) continue;
    for (const p of list) {
      const displayName = formatPlatformDisplayName(p.provider_name);
      const dedupeKey = `${displayName.toLowerCase()}::${type}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      providers.push({
        providerId: p.provider_id,
        providerName: p.provider_name,
        displayName,
        logoPath: p.logo_path ?? null,
        type,
      });
    }
  }

  return { providers, link: regionData.link ?? null };
}

function dedupeMovies(movies: MovieSummary[]): MovieSummary[] {
  const seen = new Set<number>();
  const out: MovieSummary[] = [];
  for (const m of movies) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    out.push(m);
  }
  return out;
}

interface EnrichedExtras {
  theatreDateIN: string | null;
  ottDateIN: string | null;
  providersIN: WatchProvider[];
  budget: number | null;
  revenue: number | null;
  trailer: MovieTrailer | null;
}

function pickBestTrailers(videos: RawMovieDetail["videos"]): MovieTrailer[] {
  return (videos?.results ?? [])
    .filter((v) => v.site === "YouTube" && v.key)
    .map((v) => ({
      key: v.key,
      name: v.name,
      site: v.site,
      type: v.type,
      official: Boolean(v.official),
      publishedAt: v.published_at ?? null,
    }))
    .sort((a, b) => {
      const score = (v: MovieTrailer) =>
        (v.type === "Trailer" ? 10 : v.type === "Teaser" ? 5 : 1) +
        (v.official ? 4 : 0);
      return score(b) - score(a);
    });
}

async function enrichMoviesWithIndiaInfo(
  movies: MovieSummary[],
  region: string,
  cache: Map<number, EnrichedExtras>,
  maxCount = 10,
  includeVideos = false
): Promise<MovieSummary[]> {
  const target = movies.slice(0, maxCount);
  const toFetch = target.filter((m) => !cache.has(m.id));
  const append = includeVideos
    ? "release_dates,watch/providers,videos"
    : "release_dates,watch/providers";

  await Promise.allSettled(
    toFetch.map(async (movie) => {
      const detail = await tmdbFetch<RawMovieDetail>(
        `/movie/${movie.id}`,
        { append_to_response: append },
        3600
      );
      const dates = extractRegionDates(detail.release_dates, region);
      const prov = extractRegionProviders(detail["watch/providers"], region);
      const bestTrailer = includeVideos
        ? pickBestTrailers(detail.videos)[0] ?? null
        : null;
      cache.set(movie.id, {
        theatreDateIN: dates.theatreDate,
        ottDateIN: dates.ottDate,
        providersIN: prov.providers,
        budget: detail.budget && detail.budget > 0 ? detail.budget : null,
        revenue: detail.revenue && detail.revenue > 0 ? detail.revenue : null,
        trailer: bestTrailer,
      });
    })
  );

  return movies.map((m) => {
    const extra = cache.get(m.id);
    if (!extra) return m;
    return {
      ...m,
      theatreDateIN: extra.theatreDateIN,
      ottDateIN: extra.ottDateIN,
      providersIN: extra.providersIN,
      budget: extra.budget ?? m.budget ?? null,
      revenue: extra.revenue ?? m.revenue ?? null,
    };
  });
}

export async function getGenres(): Promise<Genre[]> {
  if (!isTmdbConfigured()) return FALLBACK_GENRES;
  try {
    const data = await tmdbFetch<{ genres: Genre[] }>(
      "/genre/movie/list",
      { language: "en-US" },
      86400
    );
    return data.genres?.length ? data.genres : FALLBACK_GENRES;
  } catch {
    return FALLBACK_GENRES;
  }
}

export async function getHomeFeedData(): Promise<HomeFeedData> {
  const { region } = getTmdbCredentials();
  if (!isTmdbConfigured()) {
    return {
      configured: false,
      region,
      trending: [],
      newOnOtt: [],
      comingSoonOtt: [],
      nowInTheatres: [],
      upcomingTheatres: [],
      countdownMovies: [],
      trailers: [],
      boxOfficeTop: [],
      genres: FALLBACK_GENRES,
    };
  }

  const now = new Date();
  const today = toISODate(now);
  const tomorrow = toISODate(addDaysUTC(now, 1));
  const weekAgo = toISODate(addDaysUTC(now, -14));
  const theatreWindowStart = toISODate(addDaysUTC(now, -45));
  const upcomingTheatreEnd = toISODate(addDaysUTC(now, 180));
  const upcomingOttEnd = toISODate(addDaysUTC(now, 90));
  const yearStart = `${now.getUTCFullYear()}-01-01`;

  try {
    const [
      trendingRes,
      newOttRes,
      comingOttRes,
      nowTheatresRes,
      upcomingTheatresRes,
      boxOfficeRes,
      genres,
    ] = await Promise.all([
      tmdbFetch<{ results: RawMovie[] }>(
        "/trending/movie/week",
        { region, language: "en-US" },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          watch_region: region,
          with_release_type: "4",
          with_watch_monetization_types: "flatrate|free|ads",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": weekAgo,
          "release_date.lte": today,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "4",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": tomorrow,
          "release_date.lte": upcomingOttEnd,
          sort_by: "release_date.asc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "3|2",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": theatreWindowStart,
          "release_date.lte": today,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "3|2",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": tomorrow,
          "release_date.lte": upcomingTheatreEnd,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          "primary_release_date.gte": yearStart,
          "primary_release_date.lte": today,
          with_original_language: SUPPORTED_LANG_PIPE,
          sort_by: "revenue.desc",
          include_adult: false,
          page: 1,
        },
        3600
      ).catch(() => ({ results: [] })),
      getGenres(),
    ]);

    const allTrending = (trendingRes.results ?? []).map(normalizeMovie);
    const trendingPreferred = allTrending.filter((m) =>
      SUPPORTED_LANG_SET.has(m.originalLanguage)
    );
    const trending = dedupeMovies(
      trendingPreferred.length >= 8 ? trendingPreferred : allTrending
    ).slice(0, 14);

    let newOnOtt = dedupeMovies(
      (newOttRes.results ?? []).map(normalizeMovie)
    ).slice(0, 14);

    if (newOnOtt.length < 6) {
      const broaderOtt = await tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          watch_region: region,
          with_release_type: "4",
          with_watch_monetization_types: "flatrate|free|ads",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": theatreWindowStart,
          "release_date.lte": today,
          sort_by: "release_date.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ).catch(() => ({ results: [] }));
      newOnOtt = dedupeMovies([
        ...newOnOtt,
        ...(broaderOtt.results ?? []).map(normalizeMovie),
      ]).slice(0, 14);
    }

    const comingSoonOtt = dedupeMovies(
      (comingOttRes.results ?? []).map(normalizeMovie)
    ).slice(0, 14);
    const nowInTheatres = dedupeMovies(
      (nowTheatresRes.results ?? []).map(normalizeMovie)
    ).slice(0, 14);
    const upcomingTheatres = dedupeMovies(
      (upcomingTheatresRes.results ?? []).map(normalizeMovie)
    ).slice(0, 14);
    const boxOfficeRaw = dedupeMovies(
      (boxOfficeRes.results ?? []).map(normalizeMovie)
    ).slice(0, 8);

    const cache = new Map<number, EnrichedExtras>();

    const [
      enrichedTrending,
      enrichedNewOtt,
      enrichedComingOtt,
      enrichedNowTheatres,
      enrichedUpcomingTheatres,
      enrichedBoxOffice,
    ] = await Promise.all([
      enrichMoviesWithIndiaInfo(trending, region, cache, 8, true),
      enrichMoviesWithIndiaInfo(newOnOtt, region, cache, 10),
      enrichMoviesWithIndiaInfo(comingSoonOtt, region, cache, 8),
      enrichMoviesWithIndiaInfo(nowInTheatres, region, cache, 8),
      enrichMoviesWithIndiaInfo(upcomingTheatres, region, cache, 10, true),
      enrichMoviesWithIndiaInfo(boxOfficeRaw, region, cache, 6),
    ]);

    // Build real trailer showcase from trending + upcoming enriched videos
    const trailerSeen = new Set<number>();
    const trailers: TrailerShowcaseItem[] = [];
    for (const m of [...enrichedTrending, ...enrichedUpcomingTheatres]) {
      const extra = cache.get(m.id);
      if (!extra?.trailer || trailerSeen.has(m.id)) continue;
      trailerSeen.add(m.id);
      trailers.push({
        movieId: m.id,
        movieTitle: m.title,
        originalLanguage: m.originalLanguage,
        posterPath: m.posterPath,
        backdropPath: m.backdropPath,
        releaseDate: m.theatreDateIN ?? m.releaseDate,
        trailer: extra.trailer,
      });
      if (trailers.length >= 8) break;
    }

    // Build strictly confirmed future countdown items
    const countdownMovies: CountdownMovie[] = [];
    const cdSeen = new Set<string>();
    for (const m of enrichedUpcomingTheatres) {
      if (m.theatreDateIN && m.theatreDateIN > today) {
        const key = `${m.id}-theatre`;
        if (!cdSeen.has(key)) {
          cdSeen.add(key);
          countdownMovies.push({
            ...m,
            targetDate: m.theatreDateIN,
            releaseType: "theatre",
            category: "major",
          });
        }
      }
    }
    for (const m of enrichedComingOtt) {
      if (m.ottDateIN && m.ottDateIN > today) {
        const key = `${m.id}-ott`;
        if (!cdSeen.has(key)) {
          cdSeen.add(key);
          countdownMovies.push({
            ...m,
            targetDate: m.ottDateIN,
            releaseType: "ott",
            category: "ott",
          });
        }
      }
    }
    countdownMovies.sort((a, b) => a.targetDate.localeCompare(b.targetDate));

    // Only keep box office movies that genuinely report TMDB worldwide revenue > 0
    const boxOfficeTop = enrichedBoxOffice
      .filter((m) => (m.revenue ?? 0) > 0)
      .sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0))
      .slice(0, 6);

    return {
      configured: true,
      region,
      trending: enrichedTrending,
      newOnOtt: enrichedNewOtt,
      comingSoonOtt: enrichedComingOtt,
      nowInTheatres: enrichedNowTheatres,
      upcomingTheatres: enrichedUpcomingTheatres,
      countdownMovies: countdownMovies.slice(0, 8),
      trailers,
      boxOfficeTop,
      genres,
    };
  } catch (err) {
    return {
      configured: true,
      region,
      trending: [],
      newOnOtt: [],
      comingSoonOtt: [],
      nowInTheatres: [],
      upcomingTheatres: [],
      countdownMovies: [],
      trailers: [],
      boxOfficeTop: [],
      genres: FALLBACK_GENRES,
      error: (err as Error).message || "Failed to load movie data from TMDB.",
    };
  }
}

export async function getMovieDetails(
  id: number,
  countryOverride?: string
): Promise<MovieDetails | null> {
  if (!isTmdbConfigured() || !Number.isFinite(id) || id <= 0) return null;
  const { region: defaultRegion } = getTmdbCredentials();
  const region = (countryOverride || defaultRegion).toUpperCase();

  const [detail, regionalBoxOffice] = await Promise.all([
    tmdbFetch<RawMovieDetail>(
      `/movie/${id}`,
      {
        language: "en-US",
        append_to_response: "credits,videos,release_dates,watch/providers,similar",
      },
      1800
    ),
    fetchVerifiedRegionalBoxOffice(id),
  ]);

  const base = normalizeMovie(detail);
  const dates = extractRegionDates(detail.release_dates, region);
  const prov = extractRegionProviders(detail["watch/providers"], region);
  const availableCountries = Object.keys(detail["watch/providers"]?.results ?? {})
    .sort();

  const ytVideos = pickBestTrailers(detail.videos);

  const cast: CastMember[] = (detail.credits?.cast ?? [])
    .slice(0, 18)
    .map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character || "",
      profilePath: c.profile_path ?? null,
    }));

  const rawCrew = detail.credits?.crew ?? [];
  const directors: CrewMember[] = rawCrew
    .filter((c) => c.job === "Director")
    .slice(0, 4)
    .map((c) => ({
      id: c.id,
      name: c.name,
      job: c.job || "Director",
      department: c.department || "Directing",
      profilePath: c.profile_path ?? null,
    }));

  const composers: CrewMember[] = rawCrew
    .filter(
      (c) =>
        c.job === "Original Music Composer" ||
        c.job === "Music" ||
        c.job === "Music Director"
    )
    .slice(0, 4)
    .map((c) => ({
      id: c.id,
      name: c.name,
      job: c.job || "Music",
      department: c.department || "Sound",
      profilePath: c.profile_path ?? null,
    }));

  const keyJobs = new Set([
    "Director",
    "Writer",
    "Screenplay",
    "Story",
    "Producer",
    "Director of Photography",
    "Original Music Composer",
    "Music",
    "Editor",
  ]);
  const crewSeen = new Set<string>();
  const crew: CrewMember[] = [];
  for (const c of rawCrew) {
    if (!c.job || !keyJobs.has(c.job)) continue;
    const dedupeKey = `${c.id}-${c.job}`;
    if (crewSeen.has(dedupeKey)) continue;
    crewSeen.add(dedupeKey);
    crew.push({
      id: c.id,
      name: c.name,
      job: c.job,
      department: c.department || "Crew",
      profilePath: c.profile_path ?? null,
    });
    if (crew.length >= 12) break;
  }

  const budgetUSD = detail.budget && detail.budget > 0 ? detail.budget : null;
  const worldwideRevenueUSD =
    detail.revenue && detail.revenue > 0 ? detail.revenue : null;

  const similar: MovieSummary[] = (detail.similar?.results ?? [])
    .slice(0, 12)
    .map(normalizeMovie);

  return {
    ...base,
    runtime: detail.runtime ?? null,
    tagline: detail.tagline || null,
    status: detail.status || "Unknown",
    genres: detail.genres ?? [],
    certificationIN: dates.certification,
    theatreDateIN: dates.theatreDate,
    ottDateIN: dates.ottDate,
    providersIN: prov.providers,
    watchProvidersLinkIN: prov.link,
    availableCountries,
    cast,
    crew,
    directors,
    composers,
    trailer: ytVideos[0] ?? null,
    allTrailers: ytVideos.slice(0, 6),
    boxOffice: {
      budgetUSD,
      worldwideRevenueUSD,
      dataSource: regionalBoxOffice ? "Verified Report" : "TMDB",
      status:
        budgetUSD || worldwideRevenueUSD || regionalBoxOffice
          ? "reported"
          : "unavailable",
      regional: regionalBoxOffice,
    },
    similar,
  };
}

export async function getMovieProvidersByCountry(
  movieId: number,
  countryCode: string
): Promise<CountryProvidersResult | null> {
  if (!isTmdbConfigured() || !Number.isFinite(movieId) || movieId <= 0) {
    return null;
  }
  const code = countryCode.toUpperCase();
  const detail = await tmdbFetch<RawMovieDetail>(
    `/movie/${movieId}`,
    { append_to_response: "release_dates,watch/providers" },
    1800
  );
  const dates = extractRegionDates(detail.release_dates, code);
  const prov = extractRegionProviders(detail["watch/providers"], code);
  return {
    country: code,
    countryName: getCountryName(code),
    providers: prov.providers,
    link: prov.link,
    theatreDate: dates.theatreDate,
    ottDate: dates.ottDate,
    certification: dates.certification,
  };
}

// ── Release Calendar ──
export async function getReleaseCalendar(params: {
  startDate: string;
  endDate: string;
  language?: string;
  releaseType?: "all" | "theatre" | "ott";
}): Promise<CalendarResponse> {
  const { region } = getTmdbCredentials();
  const today = toISODate(new Date());

  if (!isTmdbConfigured()) {
    return {
      configured: false,
      region,
      startDate: params.startDate,
      endDate: params.endDate,
      today,
      items: [],
    };
  }

  const languageParam =
    params.language === "other"
      ? undefined
      : params.language || SUPPORTED_LANG_PIPE;
  const releaseType = params.releaseType || "all";

  try {
    const tasks: Array<Promise<{ type: "theatre" | "ott"; movies: RawMovie[] }>> = [];

    if (releaseType === "all" || releaseType === "theatre") {
      tasks.push(
        tmdbFetch<{ results: RawMovie[] }>(
          "/discover/movie",
          {
            region,
            with_release_type: "3|2",
            with_original_language: languageParam,
            "release_date.gte": params.startDate,
            "release_date.lte": params.endDate,
            sort_by: "popularity.desc",
            include_adult: false,
            page: 1,
          },
          1800
        )
          .then((r) => ({ type: "theatre" as const, movies: r.results ?? [] }))
          .catch(() => ({ type: "theatre" as const, movies: [] }))
      );
      // Page 2 for fuller monthly calendar coverage
      tasks.push(
        tmdbFetch<{ results: RawMovie[] }>(
          "/discover/movie",
          {
            region,
            with_release_type: "3|2",
            with_original_language: languageParam,
            "release_date.gte": params.startDate,
            "release_date.lte": params.endDate,
            sort_by: "release_date.asc",
            include_adult: false,
            page: 2,
          },
          1800
        )
          .then((r) => ({ type: "theatre" as const, movies: r.results ?? [] }))
          .catch(() => ({ type: "theatre" as const, movies: [] }))
      );
    }

    if (releaseType === "all" || releaseType === "ott") {
      tasks.push(
        tmdbFetch<{ results: RawMovie[] }>(
          "/discover/movie",
          {
            region,
            with_release_type: "4",
            with_original_language: languageParam,
            "release_date.gte": params.startDate,
            "release_date.lte": params.endDate,
            sort_by: "popularity.desc",
            include_adult: false,
            page: 1,
          },
          1800
        )
          .then((r) => ({ type: "ott" as const, movies: r.results ?? [] }))
          .catch(() => ({ type: "ott" as const, movies: [] }))
      );
    }

    const batches = await Promise.all(tasks);
    const items: CalendarMovie[] = [];
    const seen = new Set<string>();

    for (const batch of batches) {
      for (const raw of batch.movies) {
        const m = normalizeMovie(raw);
        if (
          params.language === "other" &&
          SUPPORTED_LANG_SET.has(m.originalLanguage)
        ) {
          continue;
        }
        const d = m.releaseDate ? m.releaseDate.slice(0, 10) : null;
        if (!d || d < params.startDate || d > params.endDate) continue;
        const key = `${m.id}-${batch.type}`;
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({
          ...m,
          releaseType: batch.type,
          calendarDate: d,
        });
      }
    }

    // Sort by date ascending, then popularity descending
    items.sort(
      (a, b) =>
        a.calendarDate.localeCompare(b.calendarDate) ||
        b.popularity - a.popularity
    );

    return {
      configured: true,
      region,
      startDate: params.startDate,
      endDate: params.endDate,
      today,
      items: items.slice(0, 90),
    };
  } catch (err) {
    return {
      configured: true,
      region,
      startDate: params.startDate,
      endDate: params.endDate,
      today,
      items: [],
      error: (err as Error).message || "Failed to load release calendar.",
    };
  }
}

// ── Live Countdown Hub (Strictly Confirmed Future India Dates) ──
export async function getCountdownMovies(): Promise<CountdownResponse> {
  const { region } = getTmdbCredentials();
  const now = new Date();
  const today = toISODate(now);
  const tomorrow = toISODate(addDaysUTC(now, 1));
  const windowEnd = toISODate(addDaysUTC(now, 365));

  if (!isTmdbConfigured()) {
    return { configured: false, today, items: [] };
  }

  try {
    const [majorRes, mlRes, taTeRes, hiEnRes, ottRes] = await Promise.all([
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "3|2",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": tomorrow,
          "release_date.lte": windowEnd,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "3|2",
          with_original_language: "ml",
          "release_date.gte": tomorrow,
          "release_date.lte": windowEnd,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ).catch(() => ({ results: [] })),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "3|2",
          with_original_language: "ta|te",
          "release_date.gte": tomorrow,
          "release_date.lte": windowEnd,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ).catch(() => ({ results: [] })),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "3|2",
          with_original_language: "hi|en",
          "release_date.gte": tomorrow,
          "release_date.lte": windowEnd,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ).catch(() => ({ results: [] })),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "4",
          with_original_language: SUPPORTED_LANG_PIPE,
          "release_date.gte": tomorrow,
          "release_date.lte": windowEnd,
          sort_by: "release_date.asc",
          include_adult: false,
          page: 1,
        },
        1800
      ).catch(() => ({ results: [] })),
    ]);

    const cache = new Map<number, EnrichedExtras>();

    const enrichGroup = async (
      raws: RawMovie[],
      category: CountdownMovie["category"],
      releaseType: "theatre" | "ott",
      limit: number
    ): Promise<CountdownMovie[]> => {
      const normalized = dedupeMovies(raws.map(normalizeMovie)).slice(0, limit);
      const enriched = await enrichMoviesWithIndiaInfo(
        normalized,
        region,
        cache,
        limit
      );
      const out: CountdownMovie[] = [];
      for (const m of enriched) {
        const confirmedDate =
          releaseType === "ott" ? m.ottDateIN : m.theatreDateIN;
        if (!confirmedDate || confirmedDate <= today) continue;
        out.push({
          ...m,
          targetDate: confirmedDate,
          releaseType,
          category,
        });
      }
      return out.sort((a, b) => a.targetDate.localeCompare(b.targetDate));
    };

    const [major, ml, taTe, hiEn, ott] = await Promise.all([
      enrichGroup(majorRes.results ?? [], "major", "theatre", 8),
      enrichGroup(mlRes.results ?? [], "ml", "theatre", 6),
      enrichGroup(taTeRes.results ?? [], "ta_te", "theatre", 6),
      enrichGroup(hiEnRes.results ?? [], "hi_en", "theatre", 6),
      enrichGroup(ottRes.results ?? [], "ott", "ott", 6),
    ]);

    return {
      configured: true,
      today,
      items: [...major, ...ml, ...taTe, ...hiEn, ...ott],
    };
  } catch (err) {
    return {
      configured: true,
      today,
      items: [],
      error: (err as Error).message || "Failed to load countdown releases.",
    };
  }
}

// ── Box Office Rankings (Real TMDB budget & worldwide revenue) ──
export async function getBoxOfficeRankings(params: {
  timeframe?: "week" | "year" | "all";
  language?: string;
}): Promise<BoxOfficeResponse> {
  const { region } = getTmdbCredentials();
  const timeframe = params.timeframe || "year";
  const language = params.language || "";

  if (!isTmdbConfigured()) {
    return {
      configured: false,
      timeframe,
      language,
      movies: [],
    };
  }

  const now = new Date();
  const today = toISODate(now);
  let dateGte: string | undefined;
  if (timeframe === "week") {
    dateGte = toISODate(addDaysUTC(now, -30));
  } else if (timeframe === "year") {
    dateGte = `${now.getUTCFullYear()}-01-01`;
  }

  try {
    const discoverRes = await tmdbFetch<{ results: RawMovie[] }>(
      "/discover/movie",
      {
        region,
        "primary_release_date.gte": dateGte,
        "primary_release_date.lte": today,
        with_original_language: language || SUPPORTED_LANG_PIPE,
        sort_by: "revenue.desc",
        include_adult: false,
        page: 1,
      },
      3600
    );

    const candidates = dedupeMovies(
      (discoverRes.results ?? []).map(normalizeMovie)
    ).slice(0, 14);
    const cache = new Map<number, EnrichedExtras>();
    const enriched = await enrichMoviesWithIndiaInfo(
      candidates,
      region,
      cache,
      14
    );

    const ranked = enriched
      .filter((m) => (m.revenue ?? 0) > 0 || (m.budget ?? 0) > 0)
      .sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0));

    return {
      configured: true,
      timeframe,
      language,
      movies: ranked.length > 0 ? ranked : enriched.slice(0, 10),
    };
  } catch (err) {
    return {
      configured: true,
      timeframe,
      language,
      movies: [],
      error: (err as Error).message || "Failed to load box office rankings.",
    };
  }
}

// ── Dedicated OTT Hub ──
export async function getOttHubData(params: {
  platform?: string;
  language?: string;
}): Promise<OttHubResponse> {
  const { region } = getTmdbCredentials();
  if (!isTmdbConfigured()) {
    return {
      configured: false,
      region,
      newOnOtt: [],
      comingSoonOtt: [],
      topStreaming: [],
    };
  }

  const now = new Date();
  const today = toISODate(now);
  const tomorrow = toISODate(addDaysUTC(now, 1));
  const recentStart = toISODate(addDaysUTC(now, -45));
  const upcomingEnd = toISODate(addDaysUTC(now, 120));

  const platformOpt = params.platform
    ? INDIA_OTT_PLATFORMS.find((p) => p.key === params.platform)
    : undefined;
  const langParam = params.language || SUPPORTED_LANG_PIPE;

  try {
    const [newRes, comingRes, topRes] = await Promise.all([
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          watch_region: region,
          with_release_type: "4",
          with_watch_monetization_types: "flatrate|free|ads",
          with_watch_providers: platformOpt
            ? platformOpt.providerIds.join("|")
            : undefined,
          with_original_language: langParam,
          "release_date.gte": recentStart,
          "release_date.lte": today,
          sort_by: "release_date.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          with_release_type: "4",
          with_original_language: langParam,
          "release_date.gte": tomorrow,
          "release_date.lte": upcomingEnd,
          sort_by: "release_date.asc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region,
          watch_region: region,
          with_watch_monetization_types: "flatrate|free|ads",
          with_watch_providers: platformOpt
            ? platformOpt.providerIds.join("|")
            : undefined,
          with_original_language: langParam,
          sort_by: "popularity.desc",
          include_adult: false,
          page: 1,
        },
        1800
      ),
    ]);

    const cache = new Map<number, EnrichedExtras>();
    const [newOnOtt, comingSoonOtt, topStreaming] = await Promise.all([
      enrichMoviesWithIndiaInfo(
        dedupeMovies((newRes.results ?? []).map(normalizeMovie)).slice(0, 12),
        region,
        cache,
        10
      ),
      enrichMoviesWithIndiaInfo(
        dedupeMovies((comingRes.results ?? []).map(normalizeMovie)).slice(0, 12),
        region,
        cache,
        10
      ),
      enrichMoviesWithIndiaInfo(
        dedupeMovies((topRes.results ?? []).map(normalizeMovie)).slice(0, 12),
        region,
        cache,
        10
      ),
    ]);

    return {
      configured: true,
      region,
      newOnOtt,
      comingSoonOtt,
      topStreaming,
    };
  } catch (err) {
    return {
      configured: true,
      region,
      newOnOtt: [],
      comingSoonOtt: [],
      topStreaming: [],
      error: (err as Error).message || "Failed to load OTT hub data.",
    };
  }
}

// ── Advanced Search (Movies + Actor + Director) ──
export interface SearchParams {
  query?: string;
  mode?: "movie" | "actor" | "director";
  language?: string;
  genre?: string;
  platform?: string;
  year?: string;
  page?: number;
}

export async function searchMovies(params: SearchParams): Promise<SearchResponse> {
  const mode = params.mode || "movie";
  if (!isTmdbConfigured()) {
    return {
      configured: false,
      mode,
      results: [],
      people: [],
      page: 1,
      totalPages: 0,
      totalResults: 0,
    };
  }

  const { region } = getTmdbCredentials();
  const query = params.query?.trim() || "";
  const language = params.language?.trim() || "";
  const genre = params.genre?.trim() || "";
  const platformKey = params.platform?.trim().toLowerCase() || "";
  const year = params.year?.trim() || "";
  const page = Math.max(1, Math.min(20, params.page || 1));

  // Actor or Director search via TMDB /search/person
  if ((mode === "actor" || mode === "director") && query) {
    try {
      const personRes = await tmdbFetch<{
        results: Array<{
          id: number;
          name: string;
          known_for_department?: string;
          profile_path?: string | null;
          popularity?: number;
          known_for?: Array<RawMovie & { media_type?: string }>;
        }>;
        page: number;
        total_pages: number;
        total_results: number;
      }>(
        "/search/person",
        { query, include_adult: false, page },
        600
      );

      let people: PersonSearchResult[] = (personRes.results ?? [])
        .filter((p) =>
          mode === "director"
            ? p.known_for_department === "Directing" || true
            : p.known_for_department === "Acting" || true
        )
        .sort((a, b) => {
          const targetDept = mode === "director" ? "Directing" : "Acting";
          const aMatch = a.known_for_department === targetDept ? 1 : 0;
          const bMatch = b.known_for_department === targetDept ? 1 : 0;
          return bMatch - aMatch || (b.popularity ?? 0) - (a.popularity ?? 0);
        })
        .slice(0, 8)
        .map((p) => ({
          id: p.id,
          name: p.name,
          knownForDepartment: p.known_for_department || "Film",
          profilePath: p.profile_path ?? null,
          popularity: p.popularity ?? 0,
          knownFor: (p.known_for ?? [])
            .filter((k) => !k.media_type || k.media_type === "movie")
            .map(normalizeMovie),
        }));

      // Fetch full filmography for top matching person to show their real movies
      let movieResults: MovieSummary[] = [];
      if (people[0]) {
        const credits = await tmdbFetch<{
          cast?: RawMovie[];
          crew?: Array<RawMovie & { job?: string }>;
        }>(
          `/person/${people[0].id}/movie_credits`,
          { language: "en-US" },
          1800
        ).catch(() => ({ cast: [], crew: [] }));

        const rawList =
          mode === "director"
            ? (credits.crew ?? []).filter((c) => c.job === "Director")
            : (credits.cast ?? []);

        movieResults = dedupeMovies(rawList.map(normalizeMovie));
        if (language) {
          movieResults = movieResults.filter((m) => m.originalLanguage === language);
        }
        if (genre) {
          const gid = Number(genre);
          if (Number.isFinite(gid)) {
            movieResults = movieResults.filter((m) => m.genreIds.includes(gid));
          }
        }
        if (year) {
          movieResults = movieResults.filter((m) =>
            (m.releaseDate || "").startsWith(year)
          );
        }
        movieResults.sort((a, b) => b.popularity - a.popularity);
      }

      return {
        configured: true,
        mode,
        results: movieResults.slice(0, 20),
        people,
        page: 1,
        totalPages: 1,
        totalResults: movieResults.length,
      };
    } catch (err) {
      return {
        configured: true,
        mode,
        results: [],
        people: [],
        page: 1,
        totalPages: 0,
        totalResults: 0,
        error: (err as Error).message || "Person search failed.",
      };
    }
  }

  const platformOption = platformKey
    ? INDIA_OTT_PLATFORMS.find((p) => p.key === platformKey)
    : undefined;

  try {
    if (!query) {
      const discoverRes = await tmdbFetch<{
        results: RawMovie[];
        page: number;
        total_pages: number;
        total_results: number;
      }>(
        "/discover/movie",
        {
          region,
          watch_region: region,
          with_original_language: language || SUPPORTED_LANG_PIPE,
          with_genres: genre || undefined,
          with_watch_providers: platformOption
            ? platformOption.providerIds.join("|")
            : undefined,
          with_watch_monetization_types: platformOption
            ? "flatrate|free|ads|rent|buy"
            : undefined,
          primary_release_year: year || undefined,
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        },
        900
      );

      const cache = new Map<number, EnrichedExtras>();
      const rawMovies = (discoverRes.results ?? []).map(normalizeMovie);
      const enriched = await enrichMoviesWithIndiaInfo(
        rawMovies,
        region,
        cache,
        platformOption ? 12 : 8
      );

      return {
        configured: true,
        mode: "movie",
        results: enriched,
        page: discoverRes.page || 1,
        totalPages: Math.min(discoverRes.total_pages || 1, 20),
        totalResults: discoverRes.total_results || enriched.length,
      };
    }

    const searchRes = await tmdbFetch<{
      results: RawMovie[];
      page: number;
      total_pages: number;
      total_results: number;
    }>(
      "/search/movie",
      {
        query,
        region,
        include_adult: false,
        primary_release_year: year || undefined,
        page,
      },
      600
    );

    let results = (searchRes.results ?? []).map(normalizeMovie);

    if (language) {
      results = results.filter((m) => m.originalLanguage === language);
    }
    if (genre) {
      const genreId = Number(genre);
      if (Number.isFinite(genreId)) {
        results = results.filter((m) => m.genreIds.includes(genreId));
      }
    }
    if (year) {
      results = results.filter((m) => (m.releaseDate || "").startsWith(year));
    }

    if (platformOption && results.length > 0) {
      const cache = new Map<number, EnrichedExtras>();
      const enriched = await enrichMoviesWithIndiaInfo(
        results.slice(0, 18),
        region,
        cache,
        18
      );
      results = enriched.filter((movie) =>
        (movie.providersIN ?? []).some((p) => {
          const lower = p.providerName.toLowerCase();
          return (
            platformOption.providerIds.includes(p.providerId) ||
            platformOption.matchNames.some((sub) => lower.includes(sub))
          );
        })
      );
    }

    return {
      configured: true,
      mode: "movie",
      results,
      page: searchRes.page || 1,
      totalPages: Math.min(searchRes.total_pages || 1, 20),
      totalResults:
        language || genre || platformOption
          ? results.length
          : searchRes.total_results || results.length,
    };
  } catch (err) {
    return {
      configured: true,
      mode: "movie",
      results: [],
      page: 1,
      totalPages: 0,
      totalResults: 0,
      error: (err as Error).message || "Search failed.",
    };
  }
}

export interface RecommendationParams {
  genreIds: number[];
  languages: string[];
  excludeIds: number[];
  seedIds?: number[];
}

export async function getPersonalizedRecommendations(
  params: RecommendationParams
): Promise<RecommendationsResponse> {
  if (!isTmdbConfigured()) {
    return {
      configured: false,
      results: [],
      topGenres: [],
      topLanguages: [],
    };
  }

  const { region } = getTmdbCredentials();
  const genres = await getGenres();
  const genreMap = new Map(genres.map((g) => [g.id, g]));
  const excludeSet = new Set(params.excludeIds);

  const validGenreIds = params.genreIds
    .filter((id) => genreMap.has(id))
    .slice(0, 3);
  const topGenres = validGenreIds
    .map((id) => genreMap.get(id))
    .filter((g): g is Genre => Boolean(g));
  const topLanguages = params.languages.slice(0, 3);

  try {
    const discoverTask = tmdbFetch<{ results: RawMovie[] }>(
      "/discover/movie",
      {
        region,
        with_genres: validGenreIds.length ? validGenreIds.join("|") : undefined,
        with_original_language: topLanguages.length
          ? topLanguages.join("|")
          : SUPPORTED_LANG_PIPE,
        sort_by: "popularity.desc",
        "vote_count.gte": 20,
        include_adult: false,
        page: 1,
      },
      1800
    );

    const seedTasks = (params.seedIds ?? []).slice(0, 2).map((seedId) =>
      tmdbFetch<{ results: RawMovie[] }>(
        `/movie/${seedId}/recommendations`,
        { language: "en-US", page: 1 },
        1800
      ).catch(() => ({ results: [] }))
    );

    const [discoverRes, ...seedResponses] = await Promise.all([
      discoverTask,
      ...seedTasks,
    ]);

    const combined = dedupeMovies([
      ...seedResponses.flatMap((r) => (r.results ?? []).map(normalizeMovie)),
      ...(discoverRes.results ?? []).map(normalizeMovie),
    ]).filter((m) => !excludeSet.has(m.id));

    const genreBoostSet = new Set(validGenreIds);
    const langBoostSet = new Set(topLanguages);
    combined.sort((a, b) => {
      const score = (m: MovieSummary) => {
        const gMatches =
          m.genreIds.filter((g) => genreBoostSet.has(g)).length * 3;
        const lMatch = langBoostSet.has(m.originalLanguage) ? 4 : 0;
        const ratingBoost = m.voteAverage * 0.4;
        return gMatches + lMatch + ratingBoost;
      };
      return score(b) - score(a);
    });

    const topPicks = combined.slice(0, 18);
    const cache = new Map<number, EnrichedExtras>();
    const enriched = await enrichMoviesWithIndiaInfo(topPicks, region, cache, 8);

    return {
      configured: true,
      results: enriched,
      topGenres,
      topLanguages,
    };
  } catch (err) {
    return {
      configured: true,
      results: [],
      topGenres,
      topLanguages,
      error: (err as Error).message || "Failed to load recommendations.",
    };
  }
}

// ── Daily Movie Quiz Generator (100% Real TMDB Data — Zero Copyrighted Audio/Dialogues) ──
function seededRand(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function generateQuizQuestions(params: {
  difficulty?: QuizDifficulty;
  mode?: QuizMode | "mixed";
  daily?: boolean;
  seedSuffix?: string;
}): Promise<QuizResponse> {
  const difficulty = params.difficulty || "medium";
  const mode = params.mode || "mixed";
  const isDaily = params.daily !== false;
  const dateKey = toISODate(new Date());

  if (!isTmdbConfigured()) {
    return {
      configured: false,
      dateKey,
      isDaily,
      difficulty,
      mode,
      questions: [],
    };
  }

  const rand = seededRand(
    isDaily
      ? `moonpremiere-${dateKey}-${difficulty}-${mode}`
      : `moonpremiere-practice-${params.seedSuffix || Date.now()}-${difficulty}-${mode}`
  );

  try {
    const page = difficulty === "hard" ? 2 : 1;
    const [poolA, poolB] = await Promise.all([
      tmdbFetch<{ results: RawMovie[] }>(
        "/discover/movie",
        {
          region: "IN",
          with_original_language: "ml|ta|te|hi|en",
          "vote_count.gte": difficulty === "easy" ? 250 : 60,
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        },
        3600
      ),
      tmdbFetch<{ results: RawMovie[] }>(
        "/movie/top_rated",
        { language: "en-US", page },
        3600
      ).catch(() => ({ results: [] })),
    ]);

    const pool = dedupeMovies(
      [...(poolA.results ?? []), ...(poolB.results ?? [])].map(normalizeMovie)
    ).filter((m) => m.posterPath && m.backdropPath);

    if (pool.length < 8) {
      return {
        configured: true,
        dateKey,
        isDaily,
        difficulty,
        mode,
        questions: [],
        error: "Not enough movie data from TMDB to generate quiz questions.",
      };
    }

    const pickedPool = shuffleWithSeed(pool, rand).slice(0, 10);
    const details = await Promise.allSettled(
      pickedPool.map((m) =>
        tmdbFetch<RawMovieDetail>(
          `/movie/${m.id}`,
          { append_to_response: "credits" },
          3600
        )
      )
    );

    const richMovies = details
      .filter(
        (r): r is PromiseFulfilledResult<RawMovieDetail> =>
          r.status === "fulfilled"
      )
      .map((r) => r.value);

    const allTitles = pool.map((m) => m.title);
    const allActors = richMovies
      .flatMap((d) => (d.credits?.cast ?? []).slice(0, 3))
      .filter((c) => c.profile_path && c.name);

    const modeCycle: QuizMode[] =
      mode === "mixed"
        ? ["poster", "actor", "image", "tagline", "emoji", "soundtrack"]
        : [mode];

    const blurPx =
      difficulty === "easy" ? 4 : difficulty === "medium" ? 8 : 13;

    const questions: QuizQuestion[] = [];
    for (let i = 0; i < Math.min(6, richMovies.length); i++) {
      const m = richMovies[i];
      const qMode = modeCycle[i % modeCycle.length];
      const title = m.title || m.original_title || "Untitled";
      const year = getReleaseYear(m.release_date);
      const lang = getLanguageLabel(m.original_language);
      const genreNames = (m.genres ?? []).map((g) => g.name).slice(0, 3);
      const director = m.credits?.crew?.find((c) => c.job === "Director")?.name;
      const composer = m.credits?.crew?.find(
        (c) =>
          c.job === "Original Music Composer" ||
          c.job === "Music" ||
          c.job === "Music Director"
      )?.name;
      const leadActor = (m.credits?.cast ?? []).find((c) => c.profile_path);

      const makeTitleOptions = () => {
        const distractors = shuffleWithSeed(
          allTitles.filter((t) => t !== title),
          rand
        ).slice(0, 3);
        const opts = shuffleWithSeed(
          [
            { id: "correct", label: title },
            ...distractors.map((label, idx) => ({
              id: `d-${idx}`,
              label,
            })),
          ],
          rand
        );
        return opts;
      };

      if (qMode === "actor" && leadActor && allActors.length >= 4) {
        const distActors = shuffleWithSeed(
          Array.from(
            new Set(
              allActors
                .filter((a) => a.name !== leadActor.name)
                .map((a) => a.name)
            )
          ),
          rand
        ).slice(0, 3);
        if (distActors.length === 3) {
          questions.push({
            id: `${dateKey}-q${i}-actor`,
            mode: "actor",
            difficulty,
            prompt: `Who is this actor featured in "${title}" (${year})?`,
            hint: `Character: ${leadActor.character || "Lead role"} • ${lang}`,
            imageUrl: getTmdbImageUrl(leadActor.profile_path, "w342"),
            blurAmount: difficulty === "hard" ? 3 : 0,
            options: shuffleWithSeed(
              [
                { id: "correct", label: leadActor.name },
                ...distActors.map((name, idx) => ({
                  id: `d-${idx}`,
                  label: name,
                })),
              ],
              rand
            ),
            correctOptionId: "correct",
            explanation: `${leadActor.name} stars in ${title} (${year}).`,
            movieId: m.id,
            releaseYear: year,
            language: lang,
          });
          continue;
        }
      }

      if (qMode === "soundtrack" && composer) {
        questions.push({
          id: `${dateKey}-q${i}-score`,
          mode: "soundtrack",
          difficulty,
          prompt: "Which film features an original score / music by this composer?",
          hint: `${lang} • ${year}${genreNames.length ? ` • ${genreNames.join(", ")}` : ""}`,
          clueText: `Music by ${composer}`,
          options: makeTitleOptions(),
          correctOptionId: "correct",
          explanation: `${composer} composed the music for ${title} (${year}).`,
          movieId: m.id,
          releaseYear: year,
          language: lang,
        });
        continue;
      }

      if (qMode === "tagline" && m.tagline && m.tagline.trim().length > 8) {
        questions.push({
          id: `${dateKey}-q${i}-tagline`,
          mode: "tagline",
          difficulty,
          prompt: "Guess the movie from its official promotional tagline:",
          hint: `${lang} • ${year}${director ? ` • Dir. ${director}` : ""}`,
          clueText: `"${m.tagline.trim()}"`,
          options: makeTitleOptions(),
          correctOptionId: "correct",
          explanation: `Official tagline for ${title} (${year}).`,
          movieId: m.id,
          releaseYear: year,
          language: lang,
        });
        continue;
      }

      if (qMode === "emoji") {
        const emojis = (m.genres ?? [])
          .map((g) => GENRE_EMOJIS[g.id])
          .filter(Boolean)
          .slice(0, 4);
        const emojiClue =
          emojis.length > 0 ? emojis.join("  ") : "🎬  ✨  🍿";
        questions.push({
          id: `${dateKey}-q${i}-emoji`,
          mode: "emoji",
          difficulty,
          prompt: "Decode this movie from its genre emoji & clue:",
          hint: `${lang} • ${year}${director ? ` • Dir. ${director}` : ""}`,
          clueText: emojiClue,
          options: makeTitleOptions(),
          correctOptionId: "correct",
          explanation: `${title} (${year}) — ${genreNames.join(", ") || lang}.`,
          movieId: m.id,
          releaseYear: year,
          language: lang,
        });
        continue;
      }

      if (qMode === "image") {
        questions.push({
          id: `${dateKey}-q${i}-image`,
          mode: "image",
          difficulty,
          prompt: "Guess the movie from this blurred backdrop scene:",
          hint: `${lang} • ${year}${genreNames.length ? ` • ${genreNames[0]}` : ""}`,
          imageUrl: getTmdbImageUrl(m.backdrop_path, "w780"),
          blurAmount: blurPx,
          options: makeTitleOptions(),
          correctOptionId: "correct",
          explanation: `That backdrop is from ${title} (${year}).`,
          movieId: m.id,
          releaseYear: year,
          language: lang,
        });
        continue;
      }

      // Default: blurred poster quiz
      questions.push({
        id: `${dateKey}-q${i}-poster`,
        mode: "poster",
        difficulty,
        prompt: "Guess the movie from this blurred poster:",
        hint: `${lang} • ${year}${genreNames.length ? ` • ${genreNames[0]}` : ""}`,
        imageUrl: getTmdbImageUrl(m.poster_path, "w342"),
        blurAmount: blurPx,
        options: makeTitleOptions(),
        correctOptionId: "correct",
        explanation: `That poster belongs to ${title} (${year}).`,
        movieId: m.id,
        releaseYear: year,
        language: lang,
      });
    }

    return {
      configured: true,
      dateKey,
      isDaily,
      difficulty,
      mode,
      questions,
    };
  } catch (err) {
    return {
      configured: true,
      dateKey,
      isDaily,
      difficulty,
      mode,
      questions: [],
      error: (err as Error).message || "Failed to generate movie quiz.",
    };
  }
}
