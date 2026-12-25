"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useIntro } from "@/context/IntroContext";

const INTRO_STARS = [
  { x: "8%", y: "18%", s: 3, d: 0 },
  { x: "16%", y: "62%", s: 2, d: 0.2 },
  { x: "24%", y: "34%", s: 4, d: 0.4 },
  { x: "32%", y: "78%", s: 2.5, d: 0.1 },
  { x: "40%", y: "14%", s: 3, d: 0.5 },
  { x: "56%", y: "82%", s: 2.5, d: 0.3 },
  { x: "66%", y: "28%", s: 3.5, d: 0.2 },
  { x: "74%", y: "68%", s: 2, d: 0.45 },
  { x: "82%", y: "20%", s: 3, d: 0.15 },
  { x: "90%", y: "52%", s: 2.5, d: 0.35 },
  { x: "12%", y: "86%", s: 2, d: 0.25 },
  { x: "88%", y: "80%", s: 3.5, d: 0.05 },
];

export function IntroAnimation() {
  const { showIntro, dismissIntro } = useIntro();

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(() => {
      dismissIntro();
    }, 3100);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissIntro();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showIntro, dismissIntro]);

  return (
    <AnimatePresence>
      {showIntro && (
        <motion.div
          key="moonpremiere-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#030307]"
          role="dialog"
          aria-modal="true"
          aria-label="MoonPremiere opening animation"
        >
          {/* Ambient star-glow backdrop */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 22%, rgb(var(--accent-rgb) / 0.22), transparent 52%), radial-gradient(circle at 50% 85%, rgba(255,255,255,0.06), transparent 45%)",
            }}
          />

          {/* Skip Button */}
          <button
            type="button"
            onClick={dismissIntro}
            className="absolute right-5 top-5 z-20 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-md transition-all hover:border-accent hover:bg-accent/20 hover:shadow-accent-sm"
          >
            Skip
          </button>

          {/* Twinkling & streaming stars moving downward for upward-flight feel */}
          {INTRO_STARS.map((star, idx) => (
            <motion.span
              key={idx}
              className="pointer-events-none absolute rounded-full bg-white"
              style={{
                left: star.x,
                top: star.y,
                width: star.s,
                height: star.s,
              }}
              initial={{ opacity: 0.15, y: -20 }}
              animate={{ opacity: [0.2, 1, 0.25], y: [0, 120] }}
              transition={{
                duration: 2.6,
                delay: star.d * 0.6,
                ease: "easeIn",
              }}
            />
          ))}

          {/* Glowing Moon at the destination */}
          <div className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center">
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <motion.div
                animate={{ scale: [1, 1.09, 1], opacity: [0.35, 0.58, 0.35] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -inset-8 rounded-full blur-2xl"
                style={{ background: "rgb(var(--accent-rgb) / 0.38)" }}
              />
              <svg
                viewBox="0 0 180 180"
                className="relative h-32 w-32 sm:h-40 sm:w-40 drop-shadow-[0_0_28px_rgba(255,250,220,0.45)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="moonGrad" cx="35%" cy="32%" r="70%">
                    <stop offset="0%" stopColor="#fffdf5" />
                    <stop offset="68%" stopColor="#e8e2ce" />
                    <stop offset="100%" stopColor="#bcb49e" />
                  </radialGradient>
                </defs>
                <circle cx="90" cy="90" r="68" fill="url(#moonGrad)" />
                <circle cx="66" cy="70" r="10" fill="#cfc7b0" opacity="0.65" />
                <circle cx="114" cy="64" r="7" fill="#c7bfaa" opacity="0.55" />
                <circle cx="104" cy="112" r="13" fill="#cfc7b0" opacity="0.5" />
                <circle cx="68" cy="118" r="5" fill="#c2baa4" opacity="0.6" />
                <circle cx="92" cy="84" r="4" fill="#c2baa4" opacity="0.5" />
              </svg>
            </motion.div>
          </div>

          {/* Original Cartoon Kid Flying Up Through the Stars to the Moon */}
          <motion.div
            initial={{ y: "42vh", x: -24, scale: 0.96, opacity: 0, rotate: -10 }}
            animate={{
              y: ["42vh", "-2vh", "-24vh"],
              x: [-24, 18, 0],
              scale: [0.96, 1.06, 0.7],
              opacity: [0, 1, 1, 0.92],
              rotate: [-10, 7, -2],
            }}
            transition={{
              duration: 2.35,
              times: [0, 0.55, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none relative flex flex-col items-center will-change-transform"
          >
            {/* Original SVG cartoon kid with fluttering accent scarf & star boots */}
            <svg
              viewBox="0 0 140 175"
              className="h-36 w-28 sm:h-44 sm:w-36"
              aria-hidden="true"
            >
              {/* Glowing upward star trail */}
              <motion.path
                d="M70 112 L54 170 L70 156 L86 170 Z"
                fill="rgb(var(--accent-rgb))"
                opacity="0.7"
                animate={{ opacity: [0.45, 0.9, 0.5], scaleY: [0.9, 1.12, 0.95] }}
                transition={{ duration: 0.32, repeat: Infinity }}
                style={{ transformOrigin: "70px 112px" }}
              />
              <motion.path
                d="M70 115 L62 158 L70 149 L78 158 Z"
                fill="#fff9db"
                opacity="0.85"
                animate={{ scaleY: [0.85, 1.18, 0.9] }}
                transition={{ duration: 0.25, repeat: Infinity }}
                style={{ transformOrigin: "70px 115px" }}
              />

              {/* Backpack / star-glider pack */}
              <rect
                x="49"
                y="68"
                width="42"
                height="34"
                rx="11"
                fill="#27272a"
                stroke="#52525b"
                strokeWidth="2.5"
              />
              <circle cx="70" cy="85" r="6" fill="rgb(var(--accent-rgb))" />

              {/* Fluttering Scarf (GPU transform only for low-end phones) */}
              <motion.path
                d="M54 64 C32 76 24 94 14 114 C28 112 40 100 56 80 Z"
                fill="rgb(var(--accent-rgb))"
                animate={{ rotate: [-5, 7, -5] }}
                transition={{ duration: 0.55, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "54px 66px" }}
              />

              {/* Cozy Hoodie Body */}
              <path
                d="M48 68 C48 60 92 60 92 68 L96 104 C96 112 44 112 44 104 Z"
                fill="#f4f4f5"
              />
              {/* Raised Hero Arms */}
              <path
                d="M48 72 L28 46"
                stroke="#f4f4f5"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M92 72 L112 48"
                stroke="#f4f4f5"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Little mittens */}
              <circle cx="26" cy="43" r="6.5" fill="rgb(var(--accent-rgb))" />
              <circle cx="114" cy="45" r="6.5" fill="rgb(var(--accent-rgb))" />

              {/* Legs & Star Boots */}
              <path
                d="M58 106 L52 128"
                stroke="#1e293b"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M82 106 L88 126"
                stroke="#1e293b"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <ellipse cx="50" cy="130" rx="8" ry="5" fill="rgb(var(--accent-rgb))" />
              <ellipse cx="90" cy="128" rx="8" ry="5" fill="rgb(var(--accent-rgb))" />

              {/* Scarf Collar */}
              <rect
                x="50"
                y="58"
                width="40"
                height="11"
                rx="5.5"
                fill="rgb(var(--accent-bright-rgb))"
              />

              {/* Cartoon Kid Head */}
              <circle cx="70" cy="40" r="22" fill="#f6c7a4" />
              {/* Rosy Cheeks */}
              <circle cx="56" cy="44" r="3.5" fill="#f472b6" opacity="0.45" />
              <circle cx="84" cy="44" r="3.5" fill="#f472b6" opacity="0.45" />
              {/* Happy Eyes */}
              <circle cx="62" cy="39" r="2.8" fill="#18181b" />
              <circle cx="78" cy="39" r="2.8" fill="#18181b" />
              <circle cx="63" cy="38" r="1" fill="#ffffff" />
              <circle cx="79" cy="38" r="1" fill="#ffffff" />
              {/* Big Excited Smile */}
              <path
                d="M64 46 C67 51 73 51 76 46"
                stroke="#18181b"
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />

              {/* Windswept Dark Hair */}
              <path
                d="M47 37 C46 18 62 12 72 14 C86 12 95 22 93 38 C87 26 76 24 68 27 C59 24 52 28 47 37 Z"
                fill="#18181b"
              />
              {/* Little Explorer Goggles on Forehead */}
              <rect
                x="51"
                y="21"
                width="38"
                height="11"
                rx="5.5"
                fill="rgb(var(--accent-deep-rgb))"
              />
              <circle cx="61" cy="26.5" r="5" fill="#bae6fd" stroke="#e4e4e7" strokeWidth="1.5" />
              <circle cx="79" cy="26.5" r="5" fill="#bae6fd" stroke="#e4e4e7" strokeWidth="1.5" />
            </svg>
          </motion.div>

          {/* Wordmark fading in */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[14%] flex justify-center px-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.65, ease: "easeOut" }}
              className="text-center"
            >
              <p className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Moon<span className="text-accent">Premiere</span>
              </p>
              <p className="mt-1 whitespace-nowrap text-[11px] uppercase tracking-[0.26em] text-zinc-400 sm:text-xs">
                India • Theatres &amp; OTT
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
