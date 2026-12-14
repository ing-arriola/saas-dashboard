import { getDb } from "./index";
import { activityLogs } from "./schema";

export async function logActivity(input: {
  workspaceId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
}) {
  await getDb().insert(activityLogs).values({
    id: crypto.randomUUID(),
    workspaceId: input.workspaceId,
    actorId: input.actorId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    summary: input.summary,
  });
}
