"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { logActivity } from "@/db/activity";
import { getDb } from "@/db";
import { customers } from "@/db/schema";
import type { ActionResult } from "@/lib/action-result";
import { authorize } from "@/lib/session";
import { customerWriteSchema, fieldErrors } from "@/lib/validators";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createCustomerAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = customerWriteSchema.safeParse({
    company: formData.get("company"),
    name: formData.get("name"),
    email: formData.get("email"),
    plan: formData.get("plan"),
    status: formData.get("status"),
    mrr: formData.get("mrr"),
    seats: formData.get("seats"),
    country: formData.get("country"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Check the customer fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const access = await authorize("customers.write");
  if (!access.ok) return { ok: false, error: access.error };

  const id = crypto.randomUUID();
  try {
    await getDb().insert(customers).values({
      id,
      workspaceId: access.context.workspace.id,
      company: parsed.data.company,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      plan: parsed.data.plan,
      status: parsed.data.status,
      mrrCents: Math.round(parsed.data.mrr * 100),
      seats: parsed.data.seats,
      country: parsed.data.country,
      joinedAt: new Date(),
    });
  } catch {
    return { ok: false, error: "A customer with that email already exists in this workspace." };
  }

  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "customer.created",
    entityType: "customer",
    entityId: id,
    summary: `${access.context.user.name} added ${parsed.data.company}`,
  });
  refresh();
  return { ok: true, message: "Customer added." };
}

export async function deleteCustomerAction(input: { id: string }): Promise<ActionResult> {
  const access = await authorize("customers.write");
  if (!access.ok) return { ok: false, error: access.error };
  const removed = await getDb()
    .delete(customers)
    .where(and(eq(customers.id, input.id), eq(customers.workspaceId, access.context.workspace.id)))
    .returning({ company: customers.company });
  if (!removed[0]) return { ok: false, error: "Customer not found." };
  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "customer.deleted",
    entityType: "customer",
    entityId: input.id,
    summary: `${access.context.user.name} removed ${removed[0].company}`,
  });
  refresh();
  return { ok: true, message: "Customer removed." };
}
