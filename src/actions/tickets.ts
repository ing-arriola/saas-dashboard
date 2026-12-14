"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { logActivity } from "@/db/activity";
import { getDb } from "@/db";
import { customers, tickets } from "@/db/schema";
import type { ActionResult } from "@/lib/action-result";
import { authorize } from "@/lib/session";
import { fieldErrors, ticketCreateSchema, ticketDeleteSchema, ticketStatusSchema, ticketUpdateSchema } from "@/lib/validators";

function refresh() {
  revalidatePath("/", "layout");
}

async function customerInWorkspace(workspaceId: string, customerId: string | undefined) {
  if (!customerId) return true;
  const [row] = await getDb()
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.id, customerId), eq(customers.workspaceId, workspaceId)))
    .limit(1);
  return Boolean(row);
}

export async function createTicketAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = ticketCreateSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    priority: formData.get("priority"),
    status: formData.get("status") || "open",
    customerId: formData.get("customerId"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Check the ticket fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const access = await authorize("tickets.create");
  if (!access.ok) return { ok: false, error: access.error };
  if (!(await customerInWorkspace(access.context.workspace.id, parsed.data.customerId))) {
    return { ok: false, error: "That customer is not in this workspace." };
  }

  const id = crypto.randomUUID();
  await getDb().insert(tickets).values({
    id,
    workspaceId: access.context.workspace.id,
    customerId: parsed.data.customerId ?? null,
    title: parsed.data.title,
    description: parsed.data.description,
    priority: parsed.data.priority,
    status: parsed.data.status,
    createdBy: access.context.user.id,
  });
  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "ticket.created",
    entityType: "ticket",
    entityId: id,
    summary: `${access.context.user.name} opened “${parsed.data.title}”`,
  });
  refresh();
  return { ok: true, message: "Ticket opened." };
}

export async function updateTicketAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = ticketUpdateSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    priority: formData.get("priority"),
    status: formData.get("status"),
    customerId: formData.get("customerId"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Check the ticket fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const access = await authorize("tickets.update");
  if (!access.ok) return { ok: false, error: access.error };
  if (!(await customerInWorkspace(access.context.workspace.id, parsed.data.customerId))) {
    return { ok: false, error: "That customer is not in this workspace." };
  }

  const updated = await getDb()
    .update(tickets)
    .set({
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      status: parsed.data.status,
      customerId: parsed.data.customerId ?? null,
      updatedAt: new Date(),
    })
    .where(and(eq(tickets.id, parsed.data.id), eq(tickets.workspaceId, access.context.workspace.id)))
    .returning({ id: tickets.id });
  if (!updated[0]) return { ok: false, error: "Ticket not found." };

  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "ticket.updated",
    entityType: "ticket",
    entityId: parsed.data.id,
    summary: `${access.context.user.name} updated “${parsed.data.title}”`,
  });
  refresh();
  return { ok: true, message: "Ticket updated." };
}

export async function updateTicketStatusAction(input: {
  id: string;
  status: string;
}): Promise<ActionResult> {
  const parsed = ticketStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid status." };
  const access = await authorize("tickets.update");
  if (!access.ok) return { ok: false, error: access.error };

  const updated = await getDb()
    .update(tickets)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(and(eq(tickets.id, parsed.data.id), eq(tickets.workspaceId, access.context.workspace.id)))
    .returning({ title: tickets.title });
  if (!updated[0]) return { ok: false, error: "Ticket not found." };

  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "ticket.updated",
    entityType: "ticket",
    entityId: parsed.data.id,
    summary: `${access.context.user.name} set “${updated[0].title}” to ${parsed.data.status.replaceAll("_", " ")}`,
  });
  refresh();
  return { ok: true, message: "Status updated." };
}

export async function deleteTicketAction(input: { id: string }): Promise<ActionResult> {
  const parsed = ticketDeleteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid ticket." };
  const access = await authorize("tickets.delete");
  if (!access.ok) return { ok: false, error: access.error };

  const removed = await getDb()
    .delete(tickets)
    .where(and(eq(tickets.id, parsed.data.id), eq(tickets.workspaceId, access.context.workspace.id)))
    .returning({ title: tickets.title });
  if (!removed[0]) return { ok: false, error: "Ticket not found." };

  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "ticket.deleted",
    entityType: "ticket",
    entityId: parsed.data.id,
    summary: `${access.context.user.name} deleted “${removed[0].title}”`,
  });
  refresh();
  return { ok: true, message: "Ticket deleted." };
}
