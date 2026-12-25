import {
  DEFAULT_REGION,
  FALLBACK_GENRES,
  INDIA_OTT_PLATFORMS,
  SUPPORTED_LANGUAGES,
  formatPlatformDisplayName,
} from "./constants";
import { addDaysUTC, toISODate } from "./dates";
import type {
  CastMember,
  Genre,
  HomeFeedData,
  MovieDetails,
  MovieSummary,
  MovieTrailer,
  RecommendationsResponse,
  SearchResponse,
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
  const region = (process.env.TMDB_DEFAULT_REGION?.trim() || DEFAULT_REGION).toUpperCase();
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

    // Try up to 2 attempts per host on transient network errors
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url.toString(), {
          headers,
          next: { revalidate },
          signal: AbortSignal.timeout(10000),
        });

        if (!res.ok) {
          const body = await res.text().catch(() => "");
          // HTTP errors (e.g. 401/404) come straight from TMDB — don't retry other hosts
          throw Object.assign(
            new Error(`TMDB API ${res.status}: ${body.slice(0, 180)}`),
            { isHttpError: true }
          );
        }

        return (await res.json()) as T;
      } catch (err) {
        const errorObj = err as Error & { isHttpError?: boolean; cause?: { code?: string; message?: string } };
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

// Raw TMDB shapes (minimal fields we consume)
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
}

interface RawReleaseDatesResponse {
  results?: Array<{
    iso_3166_1: string;
    release_dates?: Array<{
      certification?: string;
      release_date?: string;
      type: number; // 1=Premiere, 2=Theatrical(limited), 3=Theatrical, 4=Digital, 5=Physical, 6=TV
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
  };
  videos?: {
    results?: Array<{
      key: string;
      name: string;
      site: string;
      type: string;
      official?: boolean;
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
    (r) => r.iso_3166_1?.toUpperCase() === region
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
    items.find((d) => d.certification && d.certification.trim().length > 0)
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
  const regionData = providersResp?.results?.[region];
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

/**
 * Enriches a limited set of movie cards with confirmed India theatrical/OTT release dates
 * and JustWatch streaming providers from TMDB. Failures fall back gracefully to null ("Not announced").
 */
async function enrichMoviesWithIndiaInfo(
  movies: MovieSummary[],
  region: string,
  cache: Map<
    number,
    { theatreDateIN: string | null; ottDateIN: string | null; providersIN: WatchProvider[] }
  >,
  maxCount = 10
): Promise<MovieSummary[]> {
  const target = movies.slice(0, maxCount);
  const toFetch = target.filter((m) => !cache.has(m.id));

  await Promise.allSettled(
    toFetch.map(async (movie) => {
      const detail = await tmdbFetch<RawMovieDetail>(
        `/movie/${movie.id}`,
        { append_to_response: "release_dates,watch/providers" },
        3600
      );
      const dates = extractRegionDates(detail.release_dates, region);
      const prov = extractRegionProviders(detail["watch/providers"], region);
      cache.set(movie.id, {
        theatreDateIN: dates.theatreDate,
        ottDateIN: dates.ottDate,
        providersIN: prov.providers,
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

  try {
    const [
      trendingRes,
      newOttRes,
      comingOttRes,
      nowTheatresRes,
      upcomingTheatresRes,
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
      getGenres(),
    ]);

    // Prioritize ml, ta, hi, en in trending while still including top global buzz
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

    // If strict 14-day window has fewer than 6 confirmed digital releases, broaden to recent 45 days.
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

    // Deduplicated enrichment pass for verified India release dates & OTT providers
    const cache = new Map<
      number,
      {
        theatreDateIN: string | null;
        ottDateIN: string | null;
        providersIN: WatchProvider[];
      }
    >();

    const [
      enrichedTrending,
      enrichedNewOtt,
      enrichedComingOtt,
      enrichedNowTheatres,
      enrichedUpcomingTheatres,
    ] = await Promise.all([
      enrichMoviesWithIndiaInfo(trending, region, cache, 8),
      enrichMoviesWithIndiaInfo(newOnOtt, region, cache, 10),
      enrichMoviesWithIndiaInfo(comingSoonOtt, region, cache, 10),
      enrichMoviesWithIndiaInfo(nowInTheatres, region, cache, 10),
      enrichMoviesWithIndiaInfo(upcomingTheatres, region, cache, 10),
    ]);

    return {
      configured: true,
      region,
      trending: enrichedTrending,
      newOnOtt: enrichedNewOtt,
      comingSoonOtt: enrichedComingOtt,
      nowInTheatres: enrichedNowTheatres,
      upcomingTheatres: enrichedUpcomingTheatres,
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
      genres: FALLBACK_GENRES,
      error: (err as Error).message || "Failed to load movie data from TMDB.",
    };
  }
}

export async function getMovieDetails(id: number): Promise<MovieDetails | null> {
  if (!isTmdbConfigured() || !Number.isFinite(id) || id <= 0) return null;
  const { region } = getTmdbCredentials();

  const detail = await tmdbFetch<RawMovieDetail>(
    `/movie/${id}`,
    {
      language: "en-US",
      append_to_response: "credits,videos,release_dates,watch/providers,similar",
    },
    1800
  );

  const base = normalizeMovie(detail);
  const dates = extractRegionDates(detail.release_dates, region);
  const prov = extractRegionProviders(detail["watch/providers"], region);

  const ytVideos: MovieTrailer[] = (detail.videos?.results ?? [])
    .filter((v) => v.site === "YouTube" && v.key)
    .map((v) => ({
      key: v.key,
      name: v.name,
      site: v.site,
      type: v.type,
      official: Boolean(v.official),
    }))
    .sort((a, b) => {
      const score = (v: MovieTrailer) =>
        (v.type === "Trailer" ? 10 : v.type === "Teaser" ? 5 : 1) +
        (v.official ? 4 : 0);
      return score(b) - score(a);
    });

  const cast: CastMember[] = (detail.credits?.cast ?? [])
    .slice(0, 16)
    .map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character || "",
      profilePath: c.profile_path ?? null,
    }));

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
    cast,
    trailer: ytVideos[0] ?? null,
    allTrailers: ytVideos.slice(0, 4),
    similar,
  };
}

export interface SearchParams {
  query?: string;
  language?: string;
  genre?: string;
  platform?: string;
  year?: string;
  page?: number;
}

export async function searchMovies(params: SearchParams): Promise<SearchResponse> {
  if (!isTmdbConfigured()) {
    return {
      configured: false,
      results: [],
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

  const platformOption = platformKey
    ? INDIA_OTT_PLATFORMS.find((p) => p.key === platformKey)
    : undefined;

  try {
    // Browse/filter mode: use /discover/movie for accurate server-side filtering across all dimensions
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

      const cache = new Map<
        number,
        {
          theatreDateIN: string | null;
          ottDateIN: string | null;
          providersIN: WatchProvider[];
        }
      >();
      const rawMovies = (discoverRes.results ?? []).map(normalizeMovie);
      const enriched = await enrichMoviesWithIndiaInfo(
        rawMovies,
        region,
        cache,
        platformOption ? 12 : 8
      );

      return {
        configured: true,
        results: enriched,
        page: discoverRes.page || 1,
        totalPages: Math.min(discoverRes.total_pages || 1, 20),
        totalResults: discoverRes.total_results || enriched.length,
      };
    }

    // Text search mode: TMDB /search/movie doesn't support genre/language/provider params, so filter cleanly server-side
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
      const cache = new Map<
        number,
        {
          theatreDateIN: string | null;
          ottDateIN: string | null;
          providersIN: WatchProvider[];
        }
      >();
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

  const validGenreIds = params.genreIds.filter((id) => genreMap.has(id)).slice(0, 3);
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

    // Score gently by overlap with user's preferred genres & languages
    const genreBoostSet = new Set(validGenreIds);
    const langBoostSet = new Set(topLanguages);
    combined.sort((a, b) => {
      const score = (m: MovieSummary) => {
        const gMatches = m.genreIds.filter((g) => genreBoostSet.has(g)).length * 3;
        const lMatch = langBoostSet.has(m.originalLanguage) ? 4 : 0;
        const ratingBoost = m.voteAverage * 0.4;
        return gMatches + lMatch + ratingBoost;
      };
      return score(b) - score(a);
    });

    const topPicks = combined.slice(0, 18);
    const cache = new Map<
      number,
      {
        theatreDateIN: string | null;
        ottDateIN: string | null;
        providersIN: WatchProvider[];
      }
    >();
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
