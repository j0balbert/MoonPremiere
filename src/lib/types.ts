export type AccentName = "purple" | "blue" | "red" | "green";

export type SupportedLanguageCode = "ml" | "ta" | "te" | "hi" | "en" | "kn";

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
  /** Verified budget (USD) reported on TMDB, or null if unreported/zero. */
  budget?: number | null;
  /** Verified worldwide gross (USD) reported on TMDB, or null if unreported/zero. */
  revenue?: number | null;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profilePath: string | null;
}

export interface MovieTrailer {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  publishedAt?: string | null;
}

export interface TrailerShowcaseItem {
  movieId: number;
  movieTitle: string;
  originalLanguage: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  trailer: MovieTrailer;
}

export interface Genre {
  id: number;
  name: string;
}

export interface VerifiedRegionalBoxOffice {
  openingDay?: { amount: string; status: "reported" | "estimated" | "unverified" };
  firstWeek?: { amount: string; status: "reported" | "estimated" | "unverified" };
  indiaCollection?: { amount: string; status: "reported" | "estimated" | "unverified" };
  keralaCollection?: { amount: string; status: "reported" | "estimated" | "unverified" };
  worldwideCollection?: { amount: string; status: "reported" | "estimated" | "unverified" };
  budget?: { amount: string; status: "reported" | "estimated" | "unverified" };
  verdict?: { label: string; status: "reported" | "estimated" | "unverified" };
  source?: string;
  updatedAt?: string;
}

export interface BoxOfficeData {
  /** Exact TMDB reported budget in USD (null when 0 or unavailable). */
  budgetUSD: number | null;
  /** Exact TMDB reported worldwide gross in USD (null when 0 or unavailable). */
  worldwideRevenueUSD: number | null;
  /** Approximate INR conversion note, strictly labeled as estimated exchange rate. */
  dataSource: "TMDB" | "Verified Report";
  status: "reported" | "unavailable";
  /** Optional verified regional trade data loaded from Supabase box_office_reports if configured. */
  regional: VerifiedRegionalBoxOffice | null;
}

export interface CountryProvidersResult {
  country: string;
  countryName: string;
  providers: WatchProvider[];
  link: string | null;
  theatreDate: string | null;
  ottDate: string | null;
  certification: string | null;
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
  availableCountries: string[];
  cast: CastMember[];
  crew: CrewMember[];
  directors: CrewMember[];
  composers: CrewMember[];
  trailer: MovieTrailer | null;
  allTrailers: MovieTrailer[];
  boxOffice: BoxOfficeData;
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
  countdownMovies: CountdownMovie[];
  trailers: TrailerShowcaseItem[];
  boxOfficeTop: MovieSummary[];
  genres: Genre[];
  error?: string;
}

export interface PersonSearchResult {
  id: number;
  name: string;
  knownForDepartment: string;
  profilePath: string | null;
  popularity: number;
  knownFor: MovieSummary[];
}

export interface SearchResponse {
  configured: boolean;
  mode: "movie" | "actor" | "director";
  results: MovieSummary[];
  people?: PersonSearchResult[];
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

export interface CalendarMovie extends MovieSummary {
  releaseType: "theatre" | "ott";
  calendarDate: string; // YYYY-MM-DD confirmed date
}

export interface CalendarResponse {
  configured: boolean;
  region: string;
  startDate: string;
  endDate: string;
  today: string;
  items: CalendarMovie[];
  error?: string;
}

export interface CountdownMovie extends MovieSummary {
  targetDate: string; // YYYY-MM-DD strictly in the future
  releaseType: "theatre" | "ott";
  category: "major" | "ml" | "ta_te" | "hi_en" | "ott";
}

export interface CountdownResponse {
  configured: boolean;
  today: string;
  items: CountdownMovie[];
  error?: string;
}

export interface BoxOfficeResponse {
  configured: boolean;
  timeframe: "week" | "year" | "all";
  language: string;
  movies: MovieSummary[];
  error?: string;
}

export interface OttHubResponse {
  configured: boolean;
  region: string;
  newOnOtt: MovieSummary[];
  comingSoonOtt: MovieSummary[];
  topStreaming: MovieSummary[];
  error?: string;
}

// Notification Centre & Reminders
export type NotificationCategory = "theatrical" | "ott" | "trailer" | "quiz";

export interface NotificationPreferences {
  browserEnabled: boolean;
  theatrical: boolean;
  ott: boolean;
  trailer: boolean;
  quiz: boolean;
}

export interface MovieReminder {
  id: string;
  movieId: number;
  movieTitle: string;
  posterPath: string | null;
  type: NotificationCategory;
  targetDate: string | null; // YYYY-MM-DD or null for general alert
  note: string;
  createdAt: number;
  triggeredAt: number | null;
}

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  movieId?: number;
  href?: string;
  createdAt: number;
  read: boolean;
}

// Daily Movie Quiz
export type QuizMode =
  | "poster"
  | "actor"
  | "image"
  | "tagline"
  | "emoji"
  | "soundtrack";

export type QuizDifficulty = "easy" | "medium" | "hard";

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  mode: QuizMode;
  difficulty: QuizDifficulty;
  prompt: string;
  hint: string;
  clueText?: string;
  imageUrl?: string | null;
  blurAmount?: number; // px for poster/image guessing
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  movieId?: number;
  releaseYear?: string;
  language?: string;
}

export interface QuizResponse {
  configured: boolean;
  dateKey: string;
  isDaily: boolean;
  difficulty: QuizDifficulty;
  mode: QuizMode | "mixed";
  questions: QuizQuestion[];
  error?: string;
}

export interface QuizScoreEntry {
  id: string;
  name: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  difficulty: QuizDifficulty;
  dateKey: string;
  streak: number;
  createdAt: number;
  source: "local" | "global";
}
