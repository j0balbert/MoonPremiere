# Moon Premiere 2.0 — Your Universe of Cinema

A responsive Next.js, Tailwind CSS, and Framer Motion movie discovery and tracking platform focused on **India (`IN`)** (with country-selectable streaming availability) across **Malayalam, Tamil, Telugu, Hindi, English, and Kannada** cinema.

## Features

- **Upgraded Cinematic Homepage (`/`)**: Hero spotlight, Trending Now, Upcoming in Theatres, New & Upcoming on OTT, Live Release Countdown card, Latest Official Trailers (modal playback), Box Office Highlights, Daily Movie Quiz teaser, and Personalized Recommendations.
- **Browse Movies (`/movies`)**: Curated rows and language entry cards.
- **Movie Release Calendar (`/calendar`)**: Monthly, Weekly, and List views with Today highlight, Today's Releases banner, language filters, and Theatre / OTT release type filters.
- **Live Release Countdown (`/countdown`)**: Real-time ticking (Days / Hours / Minutes / Seconds) for strictly confirmed future India dates across Major Theatrical, Malayalam, Tamil & Telugu, Hindi & English, and Upcoming OTT.
- **OTT Streaming Hub (`/ott`)**: Filter India streaming availability by Netflix, Prime Video, JioHotstar, Sony LIV, ZEE5, Sun NXT, ManoramaMAX, aha, Apple TV+, and Lionsgate Play.
- **Box Office Tracker (`/box-office`)**: Reported TMDB worldwide gross & production budgets, rough exchange-rate INR estimates (explicitly labeled as estimates), timeframe & language filters, and an interactive **two-movie comparison tool**.
  - Unverified regional metrics (day-1, first week, India/Kerala split, trade verdict) are **never fabricated** — they display `"Not available"` unless supplied via verified reports in Supabase's `box_office_reports` table.
- **Daily Movie Quiz (`/quiz`)**: 6 quiz modes (Blurred Poster, Actor, Scene Backdrop, Official Tagline, Emoji Clue, Music Composer/Score Clue), Daily Challenge & Practice mode, Easy/Medium/Hard difficulty, timer, streak tracking, leaderboard (local + optional Supabase global sync), and shareable score.
- **Notifications & Reminders (`/notifications`)**: Per-movie reminders (Theatrical / OTT / Trailer), browser Web Notification API permission toggle, category switches, test alert, and in-app notification centre.
- **Advanced Search (`/search`)**: Search **Movies, Actors, and Directors**, recently searched queries, plus filters for Language, Genre, OTT Platform, and Year.
- **Movie Detail Page (`/movie/[id]`)**: Backdrop, poster, original title, director & music composer, cast & crew, official trailer modal, country-selectable **Where to Watch** (JustWatch via TMDB), Box Office card, Watchlist / Watched / Notify Me actions, dynamic SEO metadata (`generateMetadata`), Open Graph images, and `schema.org/Movie` JSON-LD.
- **Watchlist (`/watchlist`) & Recommendations (`/recommendations`)**: Browser `localStorage` persistence with weighted genre/language recommendations.
- **PWA Support**: Custom Moon Premiere app icons (`180`, `192`, `512`, maskable), `manifest.webmanifest`, and pass-through service worker (`public/sw.js`).
- **Accessibility & Performance**: Rotating cinema accent palette (purple, blue, red, green), subtle GPU-composited shooting stars, ~3s cartoon kid moon-flight intro with Skip, and full `prefers-reduced-motion` support.

## Required & Optional Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

| Variable | Required? | Purpose |
| --- | --- | --- |
| `TMDB_API_KEY` or `TMDB_READ_ACCESS_TOKEN` | **Yes** | Server-side TMDB API key (movies, dates, trailers, cast/crew, JustWatch providers). |
| `TMDB_DEFAULT_REGION` | Optional | Defaults to `IN` (India). |
| `TMDB_API_BASE_URL` | Optional | Defaults to `https://api.tmdb.org/3` (avoids Jio DNS sinkholes) with fallback to `https://api.themoviedb.org/3`. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Optional | Enables global Quiz Leaderboard & verified regional Box Office reports (`supabase/schema.sql`). |
| `NEXT_PUBLIC_FIREBASE_*` | Optional | Reserved for true background push notifications when the browser tab is fully closed. |

## Run Locally

```powershell
npm install
npm run dev
```

Build for production:
```powershell
npm run build
npm run start
```

## Attribution

- This product uses the TMDB API but is not endorsed or certified by TMDB.
- Where-to-watch data provided by JustWatch.
- **Made by Job Albert**
