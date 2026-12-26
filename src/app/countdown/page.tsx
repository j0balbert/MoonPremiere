import { Timer } from "lucide-react";
import { getCountdownMovies } from "@/lib/tmdb";
import { CountdownCard } from "@/components/CountdownCard";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live Release Countdowns",
  description:
    "Live ticking countdowns to confirmed Malayalam, Tamil, Telugu, Hindi, English theatrical and OTT releases in India.",
};

export default async function CountdownPage() {
  const data = await getCountdownMovies();

  if (!data.configured || data.error) {
    return <SetupBanner error={data.error} />;
  }

  const sections = [
    {
      key: "major",
      title: "Next Major Theatrical Releases",
      desc: "Top upcoming cinema releases with confirmed India theatrical dates.",
    },
    {
      key: "ml",
      title: "Upcoming Malayalam Releases",
      desc: "Confirmed future Malayalam theatrical premieres.",
    },
    {
      key: "ta_te",
      title: "Upcoming Tamil & Telugu Releases",
      desc: "Confirmed future Tamil & Telugu theatrical premieres.",
    },
    {
      key: "hi_en",
      title: "Upcoming Hindi & English Releases",
      desc: "Confirmed future Hindi & English theatrical premieres.",
    },
    {
      key: "ott",
      title: "Upcoming OTT Releases",
      desc: "Confirmed future India digital streaming dates only.",
    },
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          <Timer className="h-7 w-7 text-accent" />
          Live <span className="text-accent">Countdown</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Real-time countdowns updating every second for movies with confirmed
          future India release dates on TMDB. Unconfirmed dates are never shown.
        </p>
      </div>

      <div className="space-y-10">
        {sections.map((section) => {
          const movies = data.items.filter((m) => m.category === section.key);
          return (
            <section key={section.key}>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="h-5 w-1 rounded-full bg-accent" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {section.title}
                  </h2>
                  <p className="text-xs text-zinc-400">{section.desc}</p>
                </div>
              </div>

              {movies.length === 0 ? (
                <div className="cinema-card rounded-2xl p-6 text-sm text-zinc-400">
                  No confirmed future India release dates listed on TMDB in this
                  category right now.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {movies.map((m) => (
                    <CountdownCard
                      key={`${section.key}-${m.id}`}
                      movie={m}
                      compact
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
