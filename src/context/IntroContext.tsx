"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const INTRO_EVER_SEEN_KEY = "moonpremiere_cinematic_intro_seen_v2";
const INTRO_SESSION_KEY = "moonpremiere_cinematic_session_v2";

export type IntroMode = "none" | "full" | "short";

interface IntroContextValue {
  showIntro: boolean;
  introMode: IntroMode;
  dismissIntro: () => void;
  replayIntro: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  showIntro: false,
  introMode: "none",
  dismissIntro: () => {},
  replayIntro: () => {},
});

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [introMode, setIntroMode] = useState<IntroMode>("none");

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setIntroMode("none");
      return;
    }

    try {
      // Already saw the intro during this browsing session — never replay on navigation.
      if (sessionStorage.getItem(INTRO_SESSION_KEY)) {
        setIntroMode("none");
        return;
      }

      // Returning visitor on a new visit: play the crisp ~1-second logo reveal.
      // First-time visitor: play the full 4.5-second Cinematic Moon Reveal.
      const seenBefore = localStorage.getItem(INTRO_EVER_SEEN_KEY);
      if (seenBefore) {
        setIntroMode("short");
      } else {
        setIntroMode("full");
      }
    } catch {
      setIntroMode("full");
    }
  }, []);

  const dismissIntro = useCallback(() => {
    setIntroMode("none");
    try {
      localStorage.setItem(INTRO_EVER_SEEN_KEY, "1");
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const replayIntro = useCallback(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;
    setIntroMode("full");
  }, []);

  const value = useMemo<IntroContextValue>(
    () => ({
      showIntro: introMode !== "none",
      introMode,
      dismissIntro,
      replayIntro,
    }),
    [introMode, dismissIntro, replayIntro]
  );

  return (
    <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
