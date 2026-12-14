import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  value === "" || value === null || value === undefined ? undefined : value;

export const ticketFieldsSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  description: z.string().trim().max(5000, "Description is too long"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  customerId: z.preprocess(emptyToUndefined, z.uuid("Choose a valid customer").optional()),
});

export const ticketCreateSchema = ticketFieldsSchema;
export const ticketUpdateSchema = ticketFieldsSchema.extend({ id: z.uuid() });

export const ticketStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
});

export const ticketDeleteSchema = z.object({ id: z.uuid() });

export const customerWriteSchema = z.object({
  company: z.string().trim().min(2, "Company is required").max(120),
  name: z.string().trim().min(2, "Contact name is required").max(120),
  email: z.email("Enter a valid email"),
  plan: z.enum(["starter", "growth", "scale"]),
  status: z.enum(["active", "trialing", "past_due", "canceled"]),
  mrr: z.coerce.number().min(0, "MRR cannot be negative").max(1_000_000),
  seats: z.coerce.number().int().min(1, "At least one seat").max(100_000),
  country: z.string().trim().min(2, "Country is required").max(80),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
});

export const workspaceNameSchema = z.object({
  name: z.string().trim().min(2, "Workspace name is too short").max(80),
});

export const inviteSchema = z.object({
  role: z.enum(["admin", "member"]),
  email: z.preprocess(emptyToUndefined, z.email("Enter a valid email").optional()),
});

export const memberRoleSchema = z.object({
  membershipId: z.uuid(),
  role: z.enum(["admin", "member"]),
});

export const membershipIdSchema = z.object({
  membershipId: z.uuid(),
});

export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= [];
    errors[key].push(issue.message);
  }
  return errors;
}
