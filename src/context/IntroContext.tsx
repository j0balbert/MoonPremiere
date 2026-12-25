"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const INTRO_SESSION_KEY = "moonpremiere_intro_seen_v1";

interface IntroContextValue {
  showIntro: boolean;
  dismissIntro: () => void;
  replayIntro: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  showIntro: false,
  dismissIntro: () => {},
  replayIntro: () => {},
});

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setShowIntro(false);
      return;
    }
    try {
      const seen = sessionStorage.getItem(INTRO_SESSION_KEY);
      if (!seen) {
        setShowIntro(true);
      }
    } catch {
      setShowIntro(true);
    }
  }, []);

  const dismissIntro = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const replayIntro = useCallback(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;
    setShowIntro(true);
  }, []);

  const value = useMemo(
    () => ({ showIntro, dismissIntro, replayIntro }),
    [showIntro, dismissIntro, replayIntro]
  );

  return (
    <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
