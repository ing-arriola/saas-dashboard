import { Suspense } from "react";

import { startDemo, startGitHub } from "@/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  CredentialsSignin: "The demo sign-in did not complete. Check that the database is migrated.",
  Configuration: "Auth is missing a secret or GitHub OAuth credentials.",
  AccessDenied: "Access was denied.",
  Default: "Sign-in failed. Try the demo, or check the GitHub OAuth app.",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const githubEnabled = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
  const error = params.error ? (errors[params.error] ?? errors.Default) : null;
  const callbackUrl = params.callbackUrl || "/";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-zinc-950 p-12 text-zinc-50 lg:flex">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-2.5 rounded-full bg-indigo-400" />
          Northstar
        </div>
        <div className="max-w-md">
          <p className="text-sm text-zinc-400">Subscription operations</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance">
            Revenue, churn, and the work behind every account.
          </h1>
          <ul className="mt-8 space-y-3 text-sm text-zinc-300">
            <li>Workspaces with owner, admin, and member roles</li>
            <li>Live MRR, logo churn, and active users</li>
            <li>Customers, tickets, and an audit log</li>
          </ul>
        </div>
        <p className="text-xs text-zinc-500">Helio · demo book · $33,817 MRR</p>
      </section>
      <section className="relative flex items-center justify-center px-6 py-16">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="size-2.5 rounded-full bg-brand" />
              Northstar
            </div>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Recruiters can open the seeded Helio workspace without a GitHub account. Demo deletes and billing changes stay locked.
          </p>
          {error ? (
            <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <div className="mt-8 grid gap-3">
            <form action={startDemo}>
              <Button type="submit" className="w-full" data-testid="try-demo">
                Try the demo
              </Button>
            </form>
            {githubEnabled ? (
              <form
                action={async () => {
                  "use server";
                  await startGitHub(callbackUrl);
                }}
              >
                <Button type="submit" variant="outline" className="w-full">
                  Continue with GitHub
                </Button>
              </form>
            ) : (
              <p className="text-center text-xs text-muted-foreground">
                GitHub sign-in appears after AUTH_GITHUB_ID and AUTH_GITHUB_SECRET are set.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
