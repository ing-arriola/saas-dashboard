import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { listActivity } from "@/db/queries";
import { formatDateTime } from "@/lib/format";
import { requireWorkspace } from "@/lib/session";

export const metadata = { title: "Activity" };

export default async function ActivityPage() {
  const context = await requireWorkspace();
  const events = await listActivity(context.workspace.id);

  return (
    <div>
      <PageHeader
        title="Activity"
        description="An audit log of workspace changes: tickets, members, invites, and settings."
      />
      {events.length === 0 ? (
        <EmptyState title="No activity yet" description="Actions you take in this workspace will be recorded here." />
      ) : (
        <ol className="relative space-y-0 border-l border-border pl-6">
          {events.map((event) => (
            <li key={event.id} className="relative pb-6">
              <span className="absolute top-1.5 -left-[1.65rem] size-2 rounded-full bg-brand" />
              <p className="text-sm">{event.summary}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {event.actorName ?? "Someone"} · {formatDateTime(event.createdAt)}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
