export type AccentName = "red" | "blue" | "green";

export type SupportedLanguageCode = "ml" | "ta" | "hi" | "en";

export interface WatchProvider {
  providerId: number;
  providerName: string;
  displayName: string;
  logoPath: string | null;
  type: "flatrate" | "free" | "ads" | "rent" | "buy";
}

export interface MovieSummary {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  originalLanguage: string;
  genreIds: number[];
  voteAverage: number;
  voteCount: number;
  popularity: number;
  /** Verified India theatrical release date from TMDB release_dates (type 2/3), or null if unconfirmed. */
  theatreDateIN?: string | null;
  /** Verified India digital/OTT release date from TMDB release_dates (type 4), or null if unconfirmed. */
  ottDateIN?: string | null;
  /** Streaming/OTT providers available in India from JustWatch via TMDB. */
  providersIN?: WatchProvider[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface MovieTrailer {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetails extends MovieSummary {
  runtime: number | null;
  tagline: string | null;
  status: string;
  genres: Genre[];
  certificationIN: string | null;
  theatreDateIN: string | null;
  ottDateIN: string | null;
  providersIN: WatchProvider[];
  watchProvidersLinkIN: string | null;
  cast: CastMember[];
  trailer: MovieTrailer | null;
  allTrailers: MovieTrailer[];
  similar: MovieSummary[];
}

export interface WatchlistItem {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  originalLanguage: string;
  genreIds: number[];
  voteAverage: number;
  addedAt: number;
  watched: boolean;
  watchedAt: number | null;
}

export interface HomeFeedData {
  configured: boolean;
  region: string;
  trending: MovieSummary[];
  newOnOtt: MovieSummary[];
  comingSoonOtt: MovieSummary[];
  nowInTheatres: MovieSummary[];
  upcomingTheatres: MovieSummary[];
  genres: Genre[];
  error?: string;
}

export interface SearchResponse {
  configured: boolean;
  results: MovieSummary[];
  page: number;
  totalPages: number;
  totalResults: number;
  error?: string;
}

export interface RecommendationsResponse {
  configured: boolean;
  results: MovieSummary[];
  topGenres: Genre[];
  topLanguages: string[];
  error?: string;
}
