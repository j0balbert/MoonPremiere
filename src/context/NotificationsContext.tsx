"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toISODate } from "@/lib/dates";
import type {
  InAppNotification,
  MovieReminder,
  NotificationCategory,
  NotificationPreferences,
} from "@/lib/types";

const PREFS_KEY = "moonpremiere_notif_prefs_v1";
const REMINDERS_KEY = "moonpremiere_reminders_v1";
const INBOX_KEY = "moonpremiere_notifications_v1";

const DEFAULT_PREFS: NotificationPreferences = {
  browserEnabled: false,
  theatrical: true,
  ott: true,
  trailer: true,
  quiz: false,
};

interface NotificationsContextValue {
  prefs: NotificationPreferences;
  reminders: MovieReminder[];
  notifications: InAppNotification[];
  unreadCount: number;
  permission: NotificationPermission | "unsupported";
  hydrated: boolean;
  requestBrowserPermission: () => Promise<boolean>;
  updatePrefs: (patch: Partial<NotificationPreferences>) => void;
  addReminder: (reminder: Omit<MovieReminder, "id" | "createdAt" | "triggeredAt">) => void;
  removeReminder: (id: string) => void;
  hasReminderForMovie: (movieId: number) => boolean;
  pushNotification: (
    item: Omit<InAppNotification, "id" | "createdAt" | "read">
  ) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  clearNotifications: () => void;
  sendTestNotification: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue>({
  prefs: DEFAULT_PREFS,
  reminders: [],
  notifications: [],
  unreadCount: 0,
  permission: "unsupported",
  hydrated: false,
  requestBrowserPermission: async () => false,
  updatePrefs: () => {},
  addReminder: () => {},
  removeReminder: () => {},
  hasReminderForMovie: () => false,
  pushNotification: () => {},
  markAllRead: () => {},
  markRead: () => {},
  clearNotifications: () => {},
  sendTestNotification: () => {},
});

export function NotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS);
  const [reminders, setReminders] = useState<MovieReminder[]>([]);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >("unsupported");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }

    try {
      const pRaw = localStorage.getItem(PREFS_KEY);
      if (pRaw) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(pRaw) });
      const rRaw = localStorage.getItem(REMINDERS_KEY);
      if (rRaw) {
        const parsed = JSON.parse(rRaw);
        if (Array.isArray(parsed)) setReminders(parsed);
      }
      const iRaw = localStorage.getItem(INBOX_KEY);
      if (iRaw) {
        const parsed = JSON.parse(iRaw);
        if (Array.isArray(parsed)) setNotifications(parsed);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
      localStorage.setItem(INBOX_KEY, JSON.stringify(notifications.slice(0, 40)));
    } catch {
      // Ignore quota errors
    }
  }, [prefs, reminders, notifications, hydrated]);

  const triggerNative = useCallback(
    (title: string, body: string, category: NotificationCategory) => {
      if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        Notification.permission !== "granted"
      ) {
        return;
      }
      if (!prefs.browserEnabled || !prefs[category]) return;
      try {
        new Notification(title, {
          body,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
        });
      } catch {
        // Ignore restricted notification errors on certain mobile webviews
      }
    },
    [prefs]
  );

  const pushNotification = useCallback(
    (item: Omit<InAppNotification, "id" | "createdAt" | "read">) => {
      const next: InAppNotification = {
        ...item,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
        read: false,
      };
      setNotifications((prev) => [next, ...prev].slice(0, 40));
      triggerNative(item.title, item.body, item.category);
    },
    [triggerNative]
  );

  // Check due movie reminders when the user opens or returns to the site
  useEffect(() => {
    if (!hydrated || reminders.length === 0) return;
    const today = toISODate(new Date());
    let changed = false;
    const newlyTriggered: MovieReminder[] = [];

    const updated = reminders.map((rem) => {
      if (
        !rem.triggeredAt &&
        rem.targetDate &&
        rem.targetDate <= today &&
        prefs[rem.type]
      ) {
        changed = true;
        newlyTriggered.push(rem);
        return { ...rem, triggeredAt: Date.now() };
      }
      return rem;
    });

    if (changed) {
      setReminders(updated);
      for (const rem of newlyTriggered) {
        const label =
          rem.type === "theatrical"
            ? "is releasing in theatres!"
            : rem.type === "ott"
              ? "is scheduled for OTT!"
              : rem.type === "trailer"
                ? "trailer reminder"
                : "daily reminder";
        pushNotification({
          title: `${rem.movieTitle}`,
          body: rem.note || `${rem.movieTitle} ${label} (${rem.targetDate})`,
          category: rem.type,
          movieId: rem.movieId,
          href: `/movie/${rem.movieId}`,
        });
      }
    }
  }, [hydrated, reminders, prefs, pushNotification]);

  const requestBrowserPermission = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return false;
    }
    try {
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res === "granted") {
        setPrefs((p) => ({ ...p, browserEnabled: true }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const updatePrefs = useCallback((patch: Partial<NotificationPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const addReminder = useCallback(
    (reminder: Omit<MovieReminder, "id" | "createdAt" | "triggeredAt">) => {
      const newItem: MovieReminder = {
        ...reminder,
        id: `${reminder.movieId}-${reminder.type}-${Date.now()}`,
        createdAt: Date.now(),
        triggeredAt: null,
      };
      setReminders((prev) => {
        const deduped = prev.filter(
          (r) => !(r.movieId === reminder.movieId && r.type === reminder.type)
        );
        return [newItem, ...deduped];
      });
      setNotifications((prev) => [
        {
          id: `rem-set-${Date.now()}`,
          title: `Reminder set for ${reminder.movieTitle}`,
          body: reminder.targetDate
            ? `Alert type: ${reminder.type.toUpperCase()} • Target date: ${reminder.targetDate}`
            : `We'll keep this saved in your ${reminder.type.toUpperCase()} alerts.`,
          category: reminder.type,
          movieId: reminder.movieId,
          href: `/movie/${reminder.movieId}`,
          createdAt: Date.now(),
          read: false,
        },
        ...prev,
      ]);
    },
    []
  );

  const removeReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const hasReminderForMovie = useCallback(
    (movieId: number) => reminders.some((r) => r.movieId === movieId),
    [reminders]
  );

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const sendTestNotification = useCallback(() => {
    pushNotification({
      title: "Moon Premiere Alert Test",
      body: "Release notifications are active! You'll see reminders here and in your browser when enabled.",
      category: "theatrical",
      href: "/notifications",
    });
  }, [pushNotification]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo<NotificationsContextValue>(
    () => ({
      prefs,
      reminders,
      notifications,
      unreadCount,
      permission,
      hydrated,
      requestBrowserPermission,
      updatePrefs,
      addReminder,
      removeReminder,
      hasReminderForMovie,
      pushNotification,
      markAllRead,
      markRead,
      clearNotifications,
      sendTestNotification,
    }),
    [
      prefs,
      reminders,
      notifications,
      unreadCount,
      permission,
      hydrated,
      requestBrowserPermission,
      updatePrefs,
      addReminder,
      removeReminder,
      hasReminderForMovie,
      pushNotification,
      markAllRead,
      markRead,
      clearNotifications,
      sendTestNotification,
    ]
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
