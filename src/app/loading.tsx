export default function AppLoading() {
  return (
    <div
      aria-label="Memuat halaman..."
      className="mx-auto max-w-5xl space-y-5 px-4 py-6 md:px-8 md:py-8"
    >
      <div className="h-4 w-36 rounded bg-subtle animate-pulse" />
      <div className="h-7 w-72 max-w-full rounded bg-subtle animate-pulse" />
      <div className="h-4 w-96 max-w-full rounded bg-subtle animate-pulse" />

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="h-44 rounded-xl border border-border-subtle bg-surface p-5">
          <div className="h-4 w-32 rounded bg-subtle animate-pulse" />
          <div className="mt-4 h-24 rounded-lg bg-subtle/70 animate-pulse" />
        </div>
        <div className="h-44 rounded-xl border border-border-subtle bg-surface p-5">
          <div className="h-4 w-32 rounded bg-subtle animate-pulse" />
          <div className="mt-4 h-24 rounded-lg bg-subtle/70 animate-pulse" />
        </div>
      </div>

      <div className="h-56 rounded-xl border border-border-subtle bg-surface p-5">
        <div className="h-4 w-44 rounded bg-subtle animate-pulse" />
        <div className="mt-4 space-y-2.5">
          <div className="h-4 w-full rounded bg-subtle/70 animate-pulse" />
          <div className="h-4 w-11/12 rounded bg-subtle/70 animate-pulse" />
          <div className="h-4 w-4/5 rounded bg-subtle/70 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

