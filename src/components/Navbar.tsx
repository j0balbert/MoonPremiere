"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Bookmark, Compass, Home, Search } from "lucide-react";
import { useAccent } from "@/context/AccentContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { BrandMark } from "./BrandMark";
import { SearchButton } from "./SearchButton";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/watchlist", label: "Watchlist", icon: Bookmark },
  { href: "/recommendations", label: "For You", icon: Compass },
];

export function Navbar() {
  const pathname = usePathname();
  const { items, hydrated } = useWatchlist();
  const { label: accentLabel, cycleAccent } = useAccent();
  const watchlistCount = hydrated ? items.length : 0;

  return (
    <>
      {/* Top Navigation (Full on PC, slim header on Phone) */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-void/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label="MoonPremiere Home"
          >
            <BrandMark className="h-7 w-7 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105" />
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Moon<span className="text-accent transition-colors duration-500">Premiere</span>
            </span>
            <span className="hidden sm:inline-flex rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-zinc-400">
              IN
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full border border-accent/40 bg-accent/15 shadow-accent-sm"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.href === "/watchlist" && watchlistCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                      {watchlistCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2.5">
            <div className="hidden md:block">
              <SearchButton />
            </div>
            <div className="md:hidden">
              <SearchButton compact />
            </div>
            <button
              type="button"
              onClick={cycleAccent}
              title={`Theme accent: ${accentLabel} (click to switch)`}
              aria-label={`Current theme accent ${accentLabel}. Click to cycle accent color.`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all hover:border-accent/60 hover:shadow-accent-sm"
            >
              <span className="h-3 w-3 rounded-full bg-accent shadow-accent-sm transition-colors duration-500" />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Navigation (Phone only) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-void/90 backdrop-blur-xl safe-bottom md:hidden"
      >
        <div className="grid grid-cols-4 px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                  isActive ? "text-accent" : "text-zinc-400"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute top-0 h-0.5 w-8 rounded-full bg-accent shadow-accent-sm"
                  />
                )}
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {item.href === "/watchlist" && watchlistCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                      {watchlistCount > 99 ? "99+" : watchlistCount}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
