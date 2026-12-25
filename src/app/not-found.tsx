import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-6xl font-bold text-accent">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-white">
        Lost among the stars
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        We couldn&apos;t find the movie or page you were looking for.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-accent transition-all hover:bg-accent-bright"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
