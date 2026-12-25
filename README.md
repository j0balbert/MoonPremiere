# MoonPremiere — OTT & Theatre Movie Releases (India)

A responsive Next.js, Tailwind CSS, and Framer Motion movie discovery app focused on **India (IN)** across **Malayalam, Tamil, Hindi, and English** cinema.

## Features

- **Home (`/`)**: Hero spotlight, Trending Now, New on OTT this week, Coming soon on OTT, Now in theatres, and Upcoming in theatres.
- **Movie Page (`/movie/[id]`)**: Poster, YouTube trailer modal, rating, India certification, cast, synopsis, confirmed India **theatre date**, confirmed India **OTT release date**, and **where to watch** platforms (Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV, Sun NXT, aha, ManoramaMAX, Apple TV+, etc.). Unconfirmed dates always display **"Not announced"** — never guessed.
- **Instant Search & Filters (`/search`)**: Live debounced search plus filters for Language, Genre, OTT Platform (India), and Release Year.
- **Watchlist (`/watchlist`)**: Add/remove movies and mark as watched, persisted in browser `localStorage`.
- **Recommendations (`/recommendations`)**: Personalized suggestions weighted by the genres and languages in your watchlist (watched titles count double).
- **Dynamic Cinematic Design**:
  - Pure black night-sky theme with subtle GPU-composited shooting stars.
  - Accent color rotates automatically on every visit (**red**, **blue**, or **green**) with zero flash (and a small dot in the header lets you cycle manually).
  - Responsive navigation: sticky **top nav** on PC, slim top bar + fixed **bottom nav** on phone.
- **Smooth Animations (Reduced-Motion Safe)**:
  - ~3-second intro animation (with **Skip** button & `Escape` support): an original cartoon kid flies up through the stars to the moon, then fades into the site.
  - Expandable Search button: glows on hover, smoothly expands into a search bar on click with a **ripple** and **star burst**, and displays instant results.
  - Movie cards lift and glow on hover/tap.
  - Respects `prefers-reduced-motion: reduce` globally.

## Data & Attribution

- All movie metadata, release dates, and streaming providers are fetched **server-side** via Next.js App Router API routes and Server Components so your TMDB API key is **never exposed to the browser**.
- Attribution is included for **TMDB** and **JustWatch** in the footer and watch-provider sections.

---

## How to Run Locally

### 1. Install Node.js (if not already installed)
Install **Node.js LTS (v20 or v22)** from [nodejs.org](https://nodejs.org/) or on Windows via winget:
```powershell
winget install OpenJS.NodeJS.LTS
```

### 2. Install dependencies
```powershell
npm install
```

### 3. Configure your TMDB API key
1. Create a free API key at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).
2. Copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
3. Edit `.env.local` and set either:
   - `TMDB_API_KEY=your_v3_api_key` **or**
   - `TMDB_READ_ACCESS_TOKEN=your_v4_read_access_token`
   - Optional: `TMDB_DEFAULT_REGION=IN`

> Never prefix these variables with `NEXT_PUBLIC_`.

### 4. Start the development server
```powershell
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production locally
```powershell
npm run build
npm run start
```

---

## How to Deploy

### Option A: Vercel (Recommended)
1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Under **Environment Variables**, add:
   - `TMDB_API_KEY` (or `TMDB_READ_ACCESS_TOKEN`)
   - `TMDB_DEFAULT_REGION` = `IN`
4. Click **Deploy**. Next.js App Router, server routes, and image optimization work out of the box.

### Option B: Any Node.js Host (Railway, Render, Fly.io, VPS)
1. Set the environment variables (`TMDB_API_KEY` or `TMDB_READ_ACCESS_TOKEN`, `TMDB_DEFAULT_REGION=IN`).
2. Build command: `npm run build`
3. Start command: `npm run start`
