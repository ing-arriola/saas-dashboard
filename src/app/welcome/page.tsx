import { Suspense } from "react";
import { redirect } from "next/navigation";

import { signOutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { getAppContext } from "@/lib/session";

export const metadata = { title: "Welcome" };

export default function WelcomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Welcome />
    </Suspense>
  );
}

async function Welcome() {
  const context = await getAppContext();
  if (!context) redirect("/login");
  if (context.workspace) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md">
        <h1 className="text-xl font-semibold">No workspace yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          GitHub sign-in creates a personal workspace automatically. Sign out and try again if this account has no membership.
        </p>
        <form action={signOutAction} className="mt-6">
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
