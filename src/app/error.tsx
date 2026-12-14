"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Northstar could not load this view. If you just signed in, confirm the database migrations have run.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
