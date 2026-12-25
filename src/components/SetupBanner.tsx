import { KeyRound, ExternalLink, Tv, Film } from "lucide-react";

export function SetupBanner({ error }: { error?: string }) {
  return (
    <section className="mx-auto my-10 max-w-3xl px-4 sm:px-6">
      <div className="glass-panel rounded-3xl border border-accent/40 p-6 sm:p-10 shadow-accent">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/40 bg-accent/15 text-accent">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {error
            ? "Could not reach TMDB right now"
            : "Connect your TMDB API key to go live"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
          {error ? (
            <>
              MoonPremiere hit an error while fetching real movie data from TMDB:{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-accent">
                {error}
              </code>
            </>
          ) : (
            <>
              MoonPremiere never guesses release dates or invents mock OTT
              listings. Add your free server-side TMDB API key to load live
              India theatre releases, confirmed OTT dates, trailers, cast, and
              JustWatch streaming platforms.
            </>
          )}
        </p>

        <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-black/50 p-4 text-xs sm:text-sm">
          <p className="font-semibold text-white">Quick 3-step setup:</p>
          <ol className="list-decimal space-y-2 pl-5 text-zinc-300">
            <li>
              Create a free API key at{" "}
              <a
                href="https://www.themoviedb.org/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent underline underline-offset-4 hover:text-accent-bright"
              >
                themoviedb.org/settings/api
                <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              Copy <code className="text-zinc-100">.env.example</code> to{" "}
              <code className="text-zinc-100">.env.local</code> in the project
              root and set{" "}
              <code className="text-accent">TMDB_API_KEY=your_key</code> (never
              use <code className="text-zinc-400">NEXT_PUBLIC_</code>).
            </li>
            <li>
              Restart <code className="text-zinc-100">npm run dev</code> and
              refresh this page.
            </li>
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Film className="h-3.5 w-3.5 text-accent" />
            Malayalam • Tamil • Hindi • English
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Tv className="h-3.5 w-3.5 text-accent" />
            India (IN) Theatres &amp; OTT
          </span>
        </div>
      </div>
    </section>
  );
}
