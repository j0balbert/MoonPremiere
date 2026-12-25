export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-[340px] w-full animate-pulse rounded-3xl bg-white/[0.05] sm:h-[440px]" />
      <div className="mt-8 space-y-6">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-white/[0.05]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
