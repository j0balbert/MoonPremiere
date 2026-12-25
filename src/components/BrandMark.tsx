export function BrandMark({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M40.5 14C30.8 14 23 21.8 23 31.5C23 41.2 30.8 49 40.5 49C43.1 49 45.6 48.4 47.8 47.4C44.1 51.5 38.7 54 32.8 54C21.3 54 12 44.7 12 33.2C12 21.7 21.3 12.4 32.8 12.4C35.5 12.4 38.1 12.9 40.5 14Z"
        fill="currentColor"
        className="text-white"
      />
      <path
        d="M45 16L47.3 22.7L54 25L47.3 27.3L45 34L42.7 27.3L36 25L42.7 22.7L45 16Z"
        className="fill-accent transition-colors duration-500"
      />
    </svg>
  );
}
