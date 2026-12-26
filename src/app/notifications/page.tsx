"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  BellOff,
  CheckCheck,
  Film,
  Info,
  Sparkles,
  Trash2,
  Tv,
  Video,
} from "lucide-react";
import { useNotifications } from "@/context/NotificationsContext";
import { getTmdbImageUrl } from "@/lib/constants";
import { formatReleaseDate } from "@/lib/dates";
import type { NotificationCategory } from "@/lib/types";

const CATEGORIES: Array<{
  key: NotificationCategory;
  label: string;
  desc: string;
  icon: typeof Film;
}> = [
  {
    key: "theatrical",
    label: "Theatrical Release Reminders",
    desc: "Alerts on confirmed cinema release dates.",
    icon: Film,
  },
  {
    key: "ott",
    label: "OTT Release Alerts",
    desc: "Notifications when digital streaming dates arrive.",
    icon: Tv,
  },
  {
    key: "trailer",
    label: "Trailer Notifications",
    desc: "Track official trailer reminders you save.",
    icon: Video,
  },
  {
    key: "quiz",
    label: "Daily Movie Quiz Reminder",
    desc: "Optional nudge to keep your quiz streak alive.",
    icon: Sparkles,
  },
];

export default function NotificationsPage() {
  const {
    prefs,
    reminders,
    notifications,
    unreadCount,
    permission,
    hydrated,
    requestBrowserPermission,
    updatePrefs,
    removeReminder,
    markAllRead,
    markRead,
    clearNotifications,
    sendTestNotification,
  } = useNotifications();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-zinc-400">
        Loading notification settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <Bell className="h-7 w-7 text-accent" />
            Notifications &amp; <span className="text-accent">Alerts</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage movie release reminders, browser notifications, and alert
            categories.
          </p>
        </div>

        <button
          type="button"
          onClick={sendTestNotification}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-accent/40 bg-accent/15 px-4 py-2 text-xs font-semibold text-accent-bright transition-colors hover:bg-accent hover:text-white"
        >
          <Bell className="h-3.5 w-3.5" />
          Send Test Alert
        </button>
      </div>

      {/* Browser Push Permission Card */}
      <section className="glass-panel mb-6 rounded-2xl p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Browser Notifications
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Status:{" "}
              <strong
                className={
                  permission === "granted"
                    ? "text-emerald-400"
                    : permission === "denied"
                      ? "text-red-400"
                      : "text-zinc-200"
                }
              >
                {permission === "granted"
                  ? "Allowed"
                  : permission === "denied"
                    ? "Blocked in browser settings"
                    : permission === "unsupported"
                      ? "Not supported on this browser"
                      : "Not requested yet"}
              </strong>
            </p>
          </div>

          {permission === "granted" ? (
            <button
              type="button"
              onClick={() => updatePrefs({ browserEnabled: !prefs.browserEnabled })}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                prefs.browserEnabled
                  ? "bg-accent text-white"
                  : "border border-white/15 bg-white/5 text-zinc-300"
              }`}
            >
              {prefs.browserEnabled ? (
                <>
                  <Bell className="h-3.5 w-3.5" /> Enabled
                </>
              ) : (
                <>
                  <BellOff className="h-3.5 w-3.5" /> Paused
                </>
              )}
            </button>
          ) : permission === "default" ? (
            <button
              type="button"
              onClick={requestBrowserPermission}
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-bright transition-colors"
            >
              <Bell className="h-3.5 w-3.5" />
              Enable Browser Alerts
            </button>
          ) : null}
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-black/40 p-3 text-[11px] leading-relaxed text-zinc-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <span>
            In-app reminders and browser notifications work immediately with
            zero backend setup whenever you visit Moon Premiere. For background
            push while the browser is completely closed, configure optional{" "}
            <strong className="text-zinc-200">
              Firebase Cloud Messaging (FCM)
            </strong>{" "}
            keys in <code className="text-zinc-300">.env.local</code> (see{" "}
            <code className="text-zinc-300">.env.example</code>).
          </span>
        </p>
      </section>

      {/* Category Toggles */}
      <section className="glass-panel mb-8 rounded-2xl p-5">
        <h2 className="mb-4 font-display text-lg font-bold text-white">
          Notification Categories
        </h2>
        <div className="divide-y divide-white/[0.06]">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const enabled = prefs[cat.key];
            return (
              <div
                key={cat.key}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg border border-white/10 bg-white/5 p-2 text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {cat.label}
                    </p>
                    <p className="text-xs text-zinc-400">{cat.desc}</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => updatePrefs({ [cat.key]: !enabled })}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    enabled ? "bg-accent" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      enabled ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Movie Reminders */}
      <section className="mb-8">
        <h2 className="mb-3 font-display text-xl font-bold text-white">
          My Movie Reminders ({reminders.length})
        </h2>
        {reminders.length === 0 ? (
          <div className="cinema-card rounded-2xl p-6 text-sm text-zinc-400">
            You haven&apos;t set any movie reminders yet. Open any movie page or
            countdown card and tap <strong>Notify Me</strong>.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {reminders.map((rem) => {
              const poster = getTmdbImageUrl(rem.posterPath, "w185");
              return (
                <div
                  key={rem.id}
                  className="cinema-card flex items-center gap-3 rounded-xl p-3"
                >
                  <Link
                    href={`/movie/${rem.movieId}`}
                    className="relative h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-900"
                  >
                    {poster && (
                      <Image
                        src={poster}
                        alt={rem.movieTitle}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/movie/${rem.movieId}`}
                      className="block truncate text-sm font-semibold text-white hover:text-accent-bright"
                    >
                      {rem.movieTitle}
                    </Link>
                    <p className="text-[11px] uppercase tracking-wider text-accent-bright">
                      {rem.type}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {rem.targetDate
                        ? `Date: ${formatReleaseDate(rem.targetDate)}`
                        : "General alert"}
                      {rem.triggeredAt ? " • Delivered" : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeReminder(rem.id)}
                    aria-label={`Remove reminder for ${rem.movieTitle}`}
                    className="rounded-lg p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* In-App Notification Centre */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-white">
            Notification Centre{" "}
            {unreadCount > 0 && (
              <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-xs text-white">
                {unreadCount} new
              </span>
            )}
          </h2>
          {notifications.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:border-accent/50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
              <button
                type="button"
                onClick={clearNotifications}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-400 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="cinema-card rounded-2xl p-8 text-center text-sm text-zinc-400">
            All caught up — no notifications yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                  n.read
                    ? "border-white/[0.06] bg-surface/60"
                    : "border-accent/40 bg-accent/10"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{n.title}</p>
                    <p className="mt-0.5 text-xs text-zinc-300">{n.body}</p>
                  </div>
                  <span className="shrink-0 text-[10px] uppercase tracking-wider text-zinc-500">
                    {n.category}
                  </span>
                </div>
                {n.href && (
                  <Link
                    href={n.href}
                    className="mt-2 inline-block text-xs font-medium text-accent-bright hover:underline"
                  >
                    Open →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
