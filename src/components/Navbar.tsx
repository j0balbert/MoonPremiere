"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Bookmark,
  CalendarDays,
  Clapperboard,
  Compass,
  Flame,
  Home,
  Menu,
  Search,
  Sparkles,
  Timer,
  TrendingUp,
  Tv,
  X,
} from "lucide-react";
import { useAccent } from "@/context/AccentContext";
import { useNotifications } from "@/context/NotificationsContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { BrandMark } from "./BrandMark";
import { SearchButton } from "./SearchButton";

const DESKTOP_NAV = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/calendar", label: "Calendar" },
  { href: "/ott", label: "OTT" },
  { href: "/box-office", label: "Box Office" },
  { href: "/quiz", label: "Quiz" },
  { href: "/search", label: "Search" },
];

const MOBILE_BOTTOM_NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/ott", label: "OTT", icon: Tv },
  { href: "/quiz", label: "Quiz", icon: Sparkles },
];

const DRAWER_LINKS = [
  { href: "/movies", label: "Browse Movies", icon: Clapperboard },
  { href: "/countdown", label: "Live Countdown", icon: Timer },
  { href: "/box-office", label: "Box Office Tracker", icon: TrendingUp },
  { href: "/search", label: "Advanced Search", icon: Search },
  { href: "/watchlist", label: "My Watchlist", icon: Bookmark },
  { href: "/recommendations", label: "For You", icon: Compass },
  { href: "/notifications", label: "Notifications & Alerts", icon: Bell },
];

export function Navbar() {
  const pathname = usePathname();
  const { items, hydrated: wlReady } = useWatchlist();
  const { unreadCount, hydrated: nReady } = useNotifications();
  const { label: accentLabel, cycleAccent } = useAccent();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const watchlistCount = wlReady ? items.length : 0;
  const bellCount = nReady ? unreadCount : 0;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-void/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 group"
            aria-label="Moon Premiere Home"
          >
            <BrandMark className="h-7 w-7 transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                Moon<span className="text-accent transition-colors duration-500">Premiere</span>
              </span>
              <span className="hidden text-[9px] uppercase tracking-[0.22em] text-zinc-500 sm:block">
                Cinema Universe
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1"
          >
            {DESKTOP_NAV.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-accent/40 bg-accent/15"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <SearchButton />
            </div>
            <div className="xl:hidden">
              <SearchButton compact />
            </div>

            <Link
              href="/watchlist"
              aria-label="My Watchlist"
              title="Watchlist"
              className="relative hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-accent/50 hover:text-white sm:inline-flex"
            >
              <Bookmark className="h-4 w-4" />
              {watchlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                  {watchlistCount > 99 ? "99+" : watchlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/notifications"
              aria-label="Notifications"
              title="Notifications"
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-accent/50 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {bellCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                  {bellCount > 9 ? "9+" : bellCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={cycleAccent}
              title={`Theme accent: ${accentLabel} (click to switch)`}
              aria-label={`Current theme accent ${accentLabel}. Click to switch accent color.`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] transition-colors hover:border-accent/50"
            >
              <span className="h-3 w-3 rounded-full bg-accent transition-colors duration-500" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-void/95 backdrop-blur-xl safe-bottom lg:hidden"
      >
        <div className="grid grid-cols-5 px-1 pt-1.5">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium transition-colors ${
                  isActive ? "text-accent-bright" : "text-zinc-400"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute top-0 h-0.5 w-7 rounded-full bg-accent"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <span className="relative">
              <Menu className="h-5 w-5" />
              {(watchlistCount > 0 || bellCount > 0) && (
                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-accent" />
              )}
            </span>
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-white/10 bg-charcoal p-5 safe-bottom"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-accent" />
                  <p className="font-display text-sm font-bold uppercase tracking-widest text-white">
                    Explore Moon Premiere
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {DRAWER_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-sm font-medium transition-colors ${
                        active
                          ? "border-accent/40 bg-accent/15 text-white"
                          : "border-white/[0.06] bg-white/[0.02] text-zinc-200 hover:border-accent/35"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-accent" />
                        {item.label}
                      </span>
                      {item.href === "/watchlist" && watchlistCount > 0 && (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white">
                          {watchlistCount}
                        </span>
                      )}
                      {item.href === "/notifications" && bellCount > 0 && (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white">
                          {bellCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
