import { Suspense } from "react";
import Link from "next/link";

import { acceptInviteAction } from "@/actions/settings";
import { startGitHub } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { getInvite } from "@/db/queries";
import { auth } from "@/lib/auth";
import { isPast } from "@/lib/time";

export const metadata = { title: "Invite" };

export default function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Invite params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Invite({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const invite = await getInvite(token);
  const session = await auth();
  const expired = invite ? isPast(invite.expiresAt) : false;

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-xl bg-card p-6 ring-1 ring-foreground/10">
        <p className="text-sm font-medium">Northstar</p>
        {!invite ? (
          <>
            <h1 className="mt-3 text-xl font-semibold">Invite not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This link is invalid. Ask an admin for a new one.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-3 text-xl font-semibold">Join {invite.workspaceName}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              You were invited as {invite.role}.
              {invite.email ? ` This link is for ${invite.email}.` : ""}
            </p>
            {expired ? <p className="mt-3 text-sm text-destructive">This invite has expired.</p> : null}
            {invite.acceptedAt ? (
              <p className="mt-3 text-sm text-muted-foreground">This invite has already been used.</p>
            ) : null}
            {query.error ? <p className="mt-3 text-sm text-destructive">{query.error}</p> : null}
            {!expired && !invite.acceptedAt ? (
              session?.user ? (
                <form action={acceptInviteAction} className="mt-6">
                  <input type="hidden" name="token" value={token} />
                  <Button type="submit">Accept invite</Button>
                </form>
              ) : (
                <div className="mt-6 grid gap-3">
                  <form
                    action={async () => {
                      "use server";
                      await startGitHub(`/invite/${token}`);
                    }}
                  >
                    <Button type="submit">Continue with GitHub</Button>
                  </form>
                  <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
                    Back to sign in
                  </Link>
                </div>
              )
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
