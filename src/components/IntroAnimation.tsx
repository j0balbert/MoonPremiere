"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useIntro } from "@/context/IntroContext";
import { BrandMark } from "./BrandMark";

// Deterministic atmospheric dust motes (zero hydration mismatch, pure CSS GPU motion)
const ATMOSPHERIC_PARTICLES = [
  { top: "18%", left: "16%", size: 2.5, opacity: 0.45, dur: "4.8s", delay: "0.2s", dx: "12px" },
  { top: "24%", left: "82%", size: 2, opacity: 0.4, dur: "5.2s", delay: "0.6s", dx: "-14px" },
  { top: "36%", left: "11%", size: 1.5, opacity: 0.35, dur: "4.2s", delay: "1.0s", dx: "8px" },
  { top: "42%", left: "89%", size: 3, opacity: 0.5, dur: "5.6s", delay: "0.4s", dx: "-10px" },
  { top: "58%", left: "18%", size: 2, opacity: 0.38, dur: "4.6s", delay: "1.4s", dx: "16px" },
  { top: "64%", left: "78%", size: 2.5, opacity: 0.42, dur: "5.0s", delay: "0.8s", dx: "-12px" },
  { top: "74%", left: "28%", size: 1.5, opacity: 0.3, dur: "4.9s", delay: "0.3s", dx: "9px" },
  { top: "78%", left: "69%", size: 2, opacity: 0.44, dur: "4.4s", delay: "1.2s", dx: "-8px" },
  { top: "14%", left: "44%", size: 1.5, opacity: 0.35, dur: "5.4s", delay: "0.9s", dx: "11px" },
  { top: "29%", left: "63%", size: 2, opacity: 0.48, dur: "4.5s", delay: "1.6s", dx: "-9px" },
  { top: "51%", left: "34%", size: 1.5, opacity: 0.32, dur: "5.1s", delay: "0.5s", dx: "13px" },
  { top: "46%", left: "71%", size: 2, opacity: 0.4, dur: "4.7s", delay: "1.1s", dx: "-11px" },
  { top: "82%", left: "51%", size: 2, opacity: 0.36, dur: "5.3s", delay: "0.7s", dx: "7px" },
  { top: "22%", left: "29%", size: 1.5, opacity: 0.3, dur: "4.3s", delay: "1.5s", dx: "-7px" },
  { top: "69%", left: "12%", size: 2, opacity: 0.36, dur: "5.5s", delay: "0.1s", dx: "14px" },
  { top: "32%", left: "93%", size: 1.5, opacity: 0.32, dur: "4.8s", delay: "1.3s", dx: "-13px" },
];

/**
 * Pure CSS + lightweight SVG lunar surface (zero WebGL, zero external downloads).
 * Renders soft lunar maria, subtle crater basins, rim lighting, and an animated shadow eclipse.
 */
function RealisticMoon({ isShort }: { isShort: boolean }) {
  return (
    <div className="relative h-40 w-40 sm:h-56 sm:w-56 md:h-64 md:w-64">
      {/* Outer silver-blue atmospheric corona */}
      <motion.div
        initial={{ opacity: 0, scale: 0.72 }}
        animate={
          isShort
            ? { opacity: [0, 0.52, 0.38], scale: [0.92, 1.02, 1] }
            : { opacity: [0, 0.18, 0.62, 0.5], scale: [0.72, 0.9, 1.06, 1.02] }
        }
        transition={{
          duration: isShort ? 0.85 : 3.2,
          times: isShort ? [0, 0.55, 1] : [0, 0.3, 0.75, 1],
          ease: [0.16, 1, 0.3, 1],
        }}
        className="pointer-events-none absolute -inset-12 rounded-full blur-3xl sm:-inset-16"
        style={{
          background:
            "radial-gradient(circle, rgba(191,219,254,0.34) 0%, rgba(147,197,253,0.16) 42%, rgba(59,130,246,0.05) 68%, transparent 100%)",
        }}
      />

      {/* Secondary tight silver rim bloom */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={isShort ? { opacity: 0.45 } : { opacity: [0, 0.65, 0.5] }}
        transition={{ duration: isShort ? 0.65 : 2.8, ease: "easeOut" }}
        className="pointer-events-none absolute -inset-2 rounded-full blur-lg"
        style={{
          background:
            "radial-gradient(circle, rgba(241,245,249,0.28) 54%, rgba(147,197,253,0.18) 68%, transparent 78%)",
        }}
      />

      {/* Lunar Sphere */}
      <motion.div
        initial={{ opacity: 0, scale: isShort ? 0.96 : 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: isShort ? 0.75 : 2.9,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative h-full w-full overflow-hidden rounded-full bg-[#090c12]"
        style={{
          boxShadow:
            "inset -26px -18px 46px rgba(0,0,0,0.92), inset 8px 6px 26px rgba(219,234,254,0.24), 0 0 42px -6px rgba(147,197,253,0.32)",
        }}
      >
        {/* Base illuminated regolith shading */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 31% 28%, #f1f5f9 0%, #cbd5e1 26%, #94a3b8 48%, #475569 72%, #1e293b 88%, #07090f 100%)",
          }}
        />

        {/* Procedural SVG Lunar Maria & Crater Texture (lightweight, crisp at any DPI) */}
        <svg
          viewBox="0 0 260 260"
          className="absolute inset-0 h-full w-full opacity-[0.72] mix-blend-multiply"
          aria-hidden="true"
        >
          <defs>
            <filter id="lunarRough" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.045"
                numOctaves="3"
                seed="11"
                result="noise"
              />
              <feColorMatrix
                type="matrix"
                values="
                  0.35 0 0 0 0.25
                  0 0.38 0 0 0.28
                  0 0 0.44 0 0.34
                  0 0 0 0.65 0"
              />
            </filter>
            <radialGradient id="mariaSoft" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.62" />
              <stop offset="70%" stopColor="#334155" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#475569" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="craterBasin" cx="60%" cy="60%" r="50%">
              <stop offset="0%" stopColor="#334155" stopOpacity="0.45" />
              <stop offset="75%" stopColor="#0f172a" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
            </radialGradient>
          </defs>

          {/* Fine regolith grain */}
          <rect width="260" height="260" filter="url(#lunarRough)" opacity="0.55" />

          {/* Dark lunar maria (seas) */}
          <ellipse cx="92" cy="86" rx="44" ry="34" fill="url(#mariaSoft)" transform="rotate(-18 92 86)" />
          <ellipse cx="148" cy="108" rx="34" ry="26" fill="url(#mariaSoft)" transform="rotate(24 148 108)" />
          <ellipse cx="116" cy="158" rx="38" ry="24" fill="url(#mariaSoft)" transform="rotate(-8 116 158)" />
          <ellipse cx="168" cy="156" rx="22" ry="18" fill="url(#mariaSoft)" />
          <ellipse cx="72" cy="134" rx="24" ry="19" fill="url(#mariaSoft)" transform="rotate(14 72 134)" />

          {/* Realistic crater basins */}
          <circle cx="88" cy="186" r="14" fill="url(#craterBasin)" />
          <circle cx="136" cy="64" r="9.5" fill="url(#craterBasin)" />
          <circle cx="62" cy="102" r="7.5" fill="url(#craterBasin)" />
          <circle cx="162" cy="128" r="11" fill="url(#craterBasin)" />
          <circle cx="118" cy="120" r="6" fill="url(#craterBasin)" />
          <circle cx="182" cy="96" r="6.5" fill="url(#craterBasin)" />
          <circle cx="138" cy="198" r="8" fill="url(#craterBasin)" />
          <circle cx="76" cy="152" r="4.5" fill="url(#craterBasin)" />
          <circle cx="104" cy="76" r="4" fill="url(#craterBasin)" />
        </svg>

        {/* Subtle silver-blue atmospheric scattering tint on sunlit limb */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 22% 24%, rgba(219,234,254,0.34) 0%, rgba(147,197,253,0.08) 38%, transparent 66%)",
          }}
        />

        {/* Animated Darkness / Eclipse Terminator Reveal */}
        {!isShort && (
          <motion.div
            initial={{ x: "0%", scale: 1.06, opacity: 1 }}
            animate={{ x: "96%", scale: 1.12, opacity: 0.25 }}
            transition={{
              duration: 3.1,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute -inset-4 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 48% 50%, #000000 58%, rgba(0,0,0,0.88) 72%, transparent 94%)",
              willChange: "transform, opacity",
            }}
          />
        )}

        {/* Fine rim crescent light catching the top-left edge */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow: "inset 2px 2px 10px rgba(240,249,255,0.55)",
          }}
        />
      </motion.div>
    </div>
  );
}

export function IntroAnimation() {
  const { showIntro, introMode, dismissIntro } = useIntro();
  const isShort = introMode === "short";

  useEffect(() => {
    if (!showIntro) return;
    // First visit: ~4.6 seconds total (4-5s window).
    // Subsequent visits: crisp ~1.05 second logo animation.
    const durationMs = isShort ? 1050 : 4600;
    const timer = window.setTimeout(() => {
      dismissIntro();
    }, durationMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissIntro();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showIntro, isShort, dismissIntro]);

  return (
    <AnimatePresence>
      {showIntro && (
        <motion.div
          key={`cinematic-moon-${introMode}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: isShort ? 1 : 1.03 }}
          transition={{ duration: isShort ? 0.35 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black"
          role="dialog"
          aria-modal="true"
          aria-label="Moon Premiere opening reveal"
        >
          {/* Deep cosmic silver-blue vignette emerging softly from pure black */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isShort ? 0.55 : 0.9 }}
            transition={{ duration: isShort ? 0.5 : 2.6, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(30,58,138,0.22) 0%, rgba(15,23,42,0.18) 38%, rgba(0,0,0,0.98) 76%)",
            }}
          />

          {/* Subtle cinematic film grain / atmospheric vignette frame */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.75) 100%)",
            }}
          />

          {/* Atmospheric floating dust particles (full reveal only) */}
          {!isShort &&
            ATMOSPHERIC_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className="moon-dust pointer-events-none"
                style={
                  {
                    top: p.top,
                    left: p.left,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    "--dust-opacity": p.opacity,
                    "--dur": p.dur,
                    "--delay": p.delay,
                    "--dust-x": p.dx,
                  } as React.CSSProperties
                }
              />
            ))}

          {/* Skip Intro Button (subtle, accessible, shown on full reveal) */}
          {!isShort && (
            <motion.button
              type="button"
              onClick={dismissIntro}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.4 }}
              className="absolute right-4 top-4 z-20 rounded-lg border border-white/15 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-300 backdrop-blur-md transition-colors hover:border-blue-300/50 hover:text-white sm:right-6 sm:top-6"
            >
              Skip Intro
            </motion.button>
          )}

          {/* Centered Theatrical Composition */}
          <div className="relative z-10 flex w-full max-w-2xl flex-col items-center justify-center px-6 text-center">
            {/* Realistic Emerging Moon */}
            <RealisticMoon isShort={isShort} />

            {/* Subtle horizontal anamorphic silver-blue light flare */}
            {!isShort && (
              <motion.div
                initial={{ opacity: 0, scaleX: 0.1 }}
                animate={{ opacity: [0, 0.55, 0], scaleX: [0.15, 1.1, 0.6] }}
                transition={{
                  delay: 1.55,
                  duration: 2.1,
                  times: [0, 0.42, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none -mt-1 h-px w-[min(86vw,520px)]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(147,197,253,0.4) 30%, rgba(241,245,249,0.9) 50%, rgba(147,197,253,0.4) 70%, transparent 100%)",
                  boxShadow: "0 0 18px rgba(147,197,253,0.5)",
                }}
              />
            )}

            {/* Existing Moon Premiere Logo Reveal */}
            <motion.div
              initial={{ opacity: 0, y: isShort ? 6 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: isShort ? 0.12 : 1.85,
                duration: isShort ? 0.45 : 0.95,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-8 flex flex-col items-center sm:mt-10"
            >
              <div className="flex items-center justify-center gap-3">
                <BrandMark className="h-8 w-8 sm:h-9 sm:w-9" />
                <span className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
                  Moon<span className="text-slate-300">Premiere</span>
                </span>
              </div>

              {/* Thin silver divider line */}
              <motion.span
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{
                  delay: isShort ? 0.22 : 2.35,
                  duration: isShort ? 0.35 : 0.75,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-4 h-px w-36 origin-center sm:w-48"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(186,214,255,0.65) 50%, transparent 100%)",
                }}
              />

              {/* Tagline */}
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: isShort ? 0.28 : 2.55,
                  duration: isShort ? 0.4 : 0.8,
                  ease: "easeOut",
                }}
                className="mt-3.5 text-[10px] font-medium uppercase tracking-[0.34em] text-blue-100/75 sm:text-xs sm:tracking-[0.4em]"
              >
                Your Universe of Cinema
              </motion.p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
