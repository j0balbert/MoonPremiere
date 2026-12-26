"use client";

import { useState } from "react";
import Image from "next/image";
import { Calendar, ExternalLink, Globe, Loader2 } from "lucide-react";
import { WATCH_COUNTRIES, getTmdbImageUrl } from "@/lib/constants";
import { formatReleaseDate } from "@/lib/dates";
import type { CountryProvidersResult, WatchProvider } from "@/lib/types";

const PROVIDER_GROUP_LABELS: Record<WatchProvider["type"], string> = {
  flatrate: "Stream (Subscription)",
  free: "Free",
  ads: "Free with Ads",
  rent: "Rent",
  buy: "Buy",
};

interface WhereToWatchSectionProps {
  movieId: number;
  initialCountry?: string;
  initialProviders: WatchProvider[];
  initialLink: string | null;
  initialOttDate: string | null;
}

export function WhereToWatchSection({
  movieId,
  initialCountry = "IN",
  initialProviders,
  initialLink,
  initialOttDate,
}: WhereToWatchSectionProps) {
  const [country, setCountry] = useState(initialCountry);
  const [providers, setProviders] = useState<WatchProvider[]>(initialProviders);
  const [link, setLink] = useState<string | null>(initialLink);
  const [ottDate, setOttDate] = useState<string | null>(initialOttDate);
  const [loading, setLoading] = useState(false);

  const switchCountry = async (nextCountry: string) => {
    setCountry(nextCountry);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/providers?movieId=${movieId}&country=${encodeURIComponent(nextCountry)}`
      );
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as CountryProvidersResult;
      setProviders(data.providers ?? []);
      setLink(data.link ?? null);
      setOttDate(data.ottDate ?? null);
    } catch {
      setProviders([]);
      setLink(null);
      setOttDate(null);
    } finally {
      setLoading(false);
    }
  };

  const countryLabel =
    WATCH_COUNTRIES.find((c) => c.code === country)?.label ?? country;

  const groups = (
    ["flatrate", "free", "ads", "rent", "buy"] as WatchProvider["type"][]
  )
    .map((type) => ({
      type,
      label: PROVIDER_GROUP_LABELS[type],
      items: providers.filter((p) => p.type === type),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Calendar className="h-4 w-4 text-accent" />
            Where to Watch ({countryLabel})
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Confirmed OTT date:{" "}
            <strong className="text-zinc-200">
              {formatReleaseDate(ottDate)}
            </strong>{" "}
            • Data by{" "}
            <a
              href="https://www.justwatch.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-300 hover:underline"
            >
              JustWatch
            </a>
          </p>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-zinc-300">
          <Globe className="h-3.5 w-3.5 text-accent" />
          <select
            aria-label="Select country for streaming availability"
            value={country}
            onChange={(e) => switchCountry(e.target.value)}
            className="bg-transparent text-xs font-medium text-white outline-none"
          >
            {WATCH_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code} className="bg-zinc-900 text-white">
                {c.label} ({c.code})
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="mt-4 flex items-center gap-2 text-xs text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          Checking streaming availability in {countryLabel}...
        </div>
      ) : groups.length === 0 ? (
        <p className="mt-4 rounded-xl border border-white/[0.06] bg-black/35 p-3.5 text-sm text-zinc-400">
          Streaming platform in {countryLabel}:{" "}
          <strong className="font-semibold text-white">Not available</strong>.
          No confirmed OTT provider is listed for this region on TMDB /
          JustWatch.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {groups.map((group) => (
            <div key={group.type}>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {group.items.map((p) => {
                  const logo = getTmdbImageUrl(p.logoPath, "w185");
                  return (
                    <div
                      key={`${p.providerId}-${p.type}`}
                      className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-medium text-white"
                    >
                      {logo && (
                        <Image
                          src={logo}
                          alt={p.displayName}
                          width={26}
                          height={26}
                          className="h-6 w-6 rounded-md object-cover"
                        />
                      )}
                      <span>{p.displayName}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-bright hover:underline"
            >
              View official {countryLabel} watch links on TMDB / JustWatch
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
