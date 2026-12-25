"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ACCENT_META, ACCENT_NAMES } from "@/lib/constants";
import type { AccentName } from "@/lib/types";

interface AccentContextValue {
  accent: AccentName;
  hex: string;
  label: string;
  cycleAccent: () => void;
}

const AccentContext = createContext<AccentContextValue>({
  accent: "red",
  hex: ACCENT_META.red.hex,
  label: ACCENT_META.red.label,
  cycleAccent: () => {},
});

const STORAGE_KEY = "moonpremiere_last_accent";

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccent] = useState<AccentName>("red");

  useEffect(() => {
    const domAccent = document.documentElement.dataset.accent as
      | AccentName
      | undefined;
    if (domAccent && ACCENT_NAMES.includes(domAccent)) {
      setAccent(domAccent);
      return;
    }
    try {
      const prev = localStorage.getItem(STORAGE_KEY) as AccentName | null;
      const pool = ACCENT_NAMES.filter((c) => c !== prev);
      const picked = pool[Math.floor(Math.random() * pool.length)] ?? "red";
      document.documentElement.dataset.accent = picked;
      localStorage.setItem(STORAGE_KEY, picked);
      setAccent(picked);
    } catch {
      const picked =
        ACCENT_NAMES[Math.floor(Math.random() * ACCENT_NAMES.length)] ?? "red";
      document.documentElement.dataset.accent = picked;
      setAccent(picked);
    }
  }, []);

  const cycleAccent = useCallback(() => {
    setAccent((prev) => {
      const idx = ACCENT_NAMES.indexOf(prev);
      const next = ACCENT_NAMES[(idx + 1) % ACCENT_NAMES.length] ?? "red";
      document.documentElement.dataset.accent = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
      return next;
    });
  }, []);

  const value = useMemo<AccentContextValue>(
    () => ({
      accent,
      hex: ACCENT_META[accent].hex,
      label: ACCENT_META[accent].label,
      cycleAccent,
    }),
    [accent, cycleAccent]
  );

  return (
    <AccentContext.Provider value={value}>{children}</AccentContext.Provider>
  );
}

export function useAccent() {
  return useContext(AccentContext);
}
