import { Suspense } from "react";

import { AppShell } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { listCustomerNames } from "@/db/queries";
import { requireWorkspace } from "@/lib/session";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AuthedLayout>{children}</AuthedLayout>
    </Suspense>
  );
}

async function AuthedLayout({ children }: { children: React.ReactNode }) {
  const context = await requireWorkspace();
  const customers = await listCustomerNames(context.workspace.id);
  return (
    <AppShell
      user={context.user}
      workspace={context.workspace}
      role={context.role}
      memberships={context.memberships}
      customers={customers}
    >
      {children}
    </AppShell>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-60 border-r border-border p-4 md:block">
        <Skeleton className="h-6 w-28" />
        <div className="mt-6 space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-full" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-8">
        <Skeleton className="h-8 w-48" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </div>
        <Skeleton className="mt-4 h-72" />
      </div>
    </div>
  );
}
