const STATIC_STARS = [
  { top: "5%", left: "9%", size: 2, dur: "4.6s", delay: "0.2s" },
  { top: "11%", left: "24%", size: 1.5, dur: "5.8s", delay: "1.1s" },
  { top: "7%", left: "41%", size: 2.5, dur: "5.0s", delay: "2.0s" },
  { top: "14%", left: "58%", size: 1.5, dur: "6.2s", delay: "0.6s" },
  { top: "9%", left: "73%", size: 2, dur: "4.9s", delay: "1.7s" },
  { top: "13%", left: "89%", size: 2, dur: "6.5s", delay: "2.9s" },
  { top: "22%", left: "15%", size: 1.5, dur: "5.4s", delay: "0.8s" },
  { top: "25%", left: "34%", size: 2, dur: "4.5s", delay: "2.4s" },
  { top: "21%", left: "64%", size: 1.5, dur: "6.0s", delay: "1.3s" },
  { top: "27%", left: "82%", size: 2.5, dur: "5.1s", delay: "3.1s" },
  { top: "33%", left: "6%", size: 2, dur: "5.7s", delay: "1.9s" },
  { top: "37%", left: "46%", size: 1.5, dur: "6.4s", delay: "0.4s" },
  { top: "35%", left: "93%", size: 1.5, dur: "4.8s", delay: "2.6s" },
  { top: "44%", left: "22%", size: 2, dur: "6.9s", delay: "1.0s" },
  { top: "48%", left: "52%", size: 1.5, dur: "5.2s", delay: "3.0s" },
  { top: "46%", left: "77%", size: 2, dur: "5.9s", delay: "0.3s" },
  { top: "55%", left: "11%", size: 1.5, dur: "6.1s", delay: "2.1s" },
  { top: "58%", left: "36%", size: 2.5, dur: "4.7s", delay: "1.4s" },
  { top: "56%", left: "68%", size: 1.5, dur: "6.3s", delay: "2.7s" },
  { top: "61%", left: "88%", size: 2, dur: "5.3s", delay: "0.9s" },
  { top: "68%", left: "18%", size: 1.5, dur: "5.6s", delay: "3.3s" },
  { top: "71%", left: "44%", size: 2, dur: "6.6s", delay: "1.5s" },
  { top: "73%", left: "74%", size: 1.5, dur: "4.9s", delay: "0.5s" },
  { top: "79%", left: "8%", size: 2, dur: "5.8s", delay: "2.2s" },
  { top: "82%", left: "31%", size: 1.5, dur: "6.0s", delay: "1.2s" },
  { top: "85%", left: "57%", size: 2, dur: "5.0s", delay: "2.8s" },
  { top: "88%", left: "83%", size: 1.5, dur: "5.5s", delay: "0.7s" },
  { top: "92%", left: "21%", size: 2, dur: "6.4s", delay: "1.8s" },
];

const SHOOTING_STARS = [
  { top: "6%", right: "2%", dur: "6.8s", delay: "0.4s" },
  { top: "14%", right: "28%", dur: "8.2s", delay: "2.1s" },
  { top: "24%", right: "-20px", dur: "7.5s", delay: "3.8s" },
  { top: "32%", right: "44%", dur: "9.0s", delay: "1.2s" },
  { top: "41%", right: "14%", dur: "7.2s", delay: "5.0s" },
  { top: "11%", right: "62%", dur: "8.6s", delay: "6.2s" },
  { top: "53%", right: "4%", dur: "9.4s", delay: "2.9s" },
  { top: "62%", right: "36%", dur: "8.0s", delay: "4.5s" },
  { top: "20%", right: "18%", dur: "10.2s", delay: "7.1s" },
];

export function StarfieldBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
      aria-hidden="true"
    >
      {/* Subtle atmospheric accent glow at the top horizon */}
      <div
        className="absolute -top-40 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full opacity-[0.14] blur-[110px] transition-colors duration-700"
        style={{ background: "rgb(var(--accent-rgb))" }}
      />
      <div
        className="absolute bottom-0 right-0 h-[340px] w-[520px] rounded-full opacity-[0.06] blur-[120px] transition-colors duration-700"
        style={{ background: "rgb(var(--accent-bright-rgb))" }}
      />

      {/* Twinkling star dots */}
      {STATIC_STARS.map((star, idx) => (
        <span
          key={idx}
          className="star-dot"
          style={
            {
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              "--dur": star.dur,
              "--delay": star.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Subtle shooting stars */}
      {SHOOTING_STARS.map((s, idx) => (
        <span
          key={idx}
          className="shooting-star"
          style={
            {
              top: s.top,
              right: s.right,
              "--dur": s.dur,
              "--delay": s.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
