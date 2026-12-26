"use client";

import { useEffect, useState } from "react";
import { Loader2, Tv } from "lucide-react";
import { INDIA_OTT_PLATFORMS, SUPPORTED_LANGUAGES } from "@/lib/constants";
import type { OttHubResponse } from "@/lib/types";
import { MovieRow } from "@/components/MovieRow";
import { SetupBanner } from "@/components/SetupBanner";

export default function OttHubPage() {
  const [platform, setPlatform] = useState("");
  const [language, setLanguage] = useState("");
  const [data, setData] = useState<OttHubResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const sp = new URLSearchParams();
    if (platform) sp.set("platform", platform);
    if (language) sp.set("language", language);

    fetch(`/api/ott?${sp.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<OttHubResponse>)
      .then((res) => setData(res))
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setData({
            configured: true,
            region: "IN",
            newOnOtt: [],
            comingSoonOtt: [],
            topStreaming: [],
            error: "Failed to load OTT streaming hub.",
          });
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [platform, language]);

  if (data && (!data.configured || data.error)) {
    return <SetupBanner error={data.error} />;
  }

  const activePlatformLabel =
    INDIA_OTT_PLATFORMS.find((p) => p.key === platform)?.label ?? "All Platforms";

  return (
    <div className="pb-12 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <Tv className="h-7 w-7 text-accent" />
            OTT <span className="text-accent">Streaming Hub</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Browse confirmed India streaming availability across Netflix, Prime
            Video, JioHotstar, Sony LIV, ZEE5, Sun NXT, ManoramaMAX &amp; more.
            Powered by JustWatch via TMDB.
          </p>
        </div>

        {/* Platform Filter Pills */}
        <div className="glass-panel mb-6 space-y-4 rounded-2xl p-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Platform (India)
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPlatform("")}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  !platform
                    ? "border-accent bg-accent text-white"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
                }`}
              >
                All Platforms
              </button>
              {INDIA_OTT_PLATFORMS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPlatform(p.key)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    platform === p.key
                      ? "border-accent bg-accent text-white"
                      : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-accent/50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Language
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setLanguage("")}
                className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                  !language
                    ? "border-accent bg-accent/20 text-accent-bright"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                }`}
              >
                All
              </button>
              {SUPPORTED_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                    language === l.code
                      ? "border-accent bg-accent/20 text-accent-bright"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Loading {activePlatformLabel} catalog...
        </div>
      ) : (
        <>
          <MovieRow
            title={`New on ${activePlatformLabel}`}
            subtitle="Recently confirmed digital releases streaming in India."
            movies={data?.newOnOtt ?? []}
            dateMode="ott"
            emptyMessage={`No recently confirmed digital releases found for ${activePlatformLabel}.`}
          />

          <MovieRow
            title={`Popular Streaming on ${activePlatformLabel}`}
            subtitle="Top-ranked movies currently available in India on JustWatch / TMDB."
            movies={data?.topStreaming ?? []}
            dateMode="ott"
            emptyMessage={`No streaming listings currently available for ${activePlatformLabel}.`}
          />

          <MovieRow
            title="Upcoming Confirmed OTT Releases"
            subtitle="Only confirmed future India digital dates — unannounced dates are never guessed."
            movies={data?.comingSoonOtt ?? []}
            dateMode="ott"
            emptyMessage="No upcoming India OTT release dates are confirmed on TMDB yet."
          />
        </>
      )}
    </div>
  );
}
