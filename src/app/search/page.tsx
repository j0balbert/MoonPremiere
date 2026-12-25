import { Suspense } from "react";
import { getGenres } from "@/lib/tmdb";
import { SearchClient } from "@/components/SearchClient";

export const dynamic = "force-dynamic";

export default async function SearchPage() {
  const genres = await getGenres();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-zinc-400">
          Loading search...
        </div>
      }
    >
      <SearchClient initialGenres={genres} />
    </Suspense>
  );
}
