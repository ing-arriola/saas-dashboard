"use server";

import { randomBytes } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { logActivity } from "@/db/activity";
import { getDb } from "@/db";
import { invites, memberships, users, workspaces } from "@/db/schema";
import { seedDatabase } from "@/db/seed";
import type { ActionResult } from "@/lib/action-result";
import { canAssignRole, canManageMember } from "@/lib/rbac";
import { WORKSPACE_COOKIE, authorize, getAppContext } from "@/lib/session";
import {
  fieldErrors,
  inviteSchema,
  memberRoleSchema,
  membershipIdSchema,
  profileSchema,
  workspaceNameSchema,
} from "@/lib/validators";

function refresh() {
  revalidatePath("/", "layout");
}

export async function updateProfileAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = profileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: "Check your name.", fieldErrors: fieldErrors(parsed.error) };
  }
  const access = await authorize("profile.update");
  if (!access.ok) return { ok: false, error: access.error };
  await getDb().update(users).set({ name: parsed.data.name }).where(eq(users.id, access.context.user.id));
  refresh();
  return { ok: true, message: "Profile saved." };
}

export async function updateWorkspaceAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = workspaceNameSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: "Check the workspace name.", fieldErrors: fieldErrors(parsed.error) };
  }
  const access = await authorize("workspace.update");
  if (!access.ok) return { ok: false, error: access.error };
  await getDb()
    .update(workspaces)
    .set({ name: parsed.data.name })
    .where(eq(workspaces.id, access.context.workspace.id));
  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "workspace.updated",
    entityType: "workspace",
    entityId: access.context.workspace.id,
    summary: `${access.context.user.name} renamed the workspace to ${parsed.data.name}`,
  });
  refresh();
  return { ok: true, message: "Workspace updated." };
}

export async function createInviteAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = inviteSchema.safeParse({
    role: formData.get("role"),
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Check the invite.", fieldErrors: fieldErrors(parsed.error) };
  }
  const access = await authorize("members.invite");
  if (!access.ok) return { ok: false, error: access.error };
  if (!canAssignRole(access.context.role, parsed.data.role)) {
    return { ok: false, error: "You cannot invite someone with that role." };
  }

  const token = randomBytes(24).toString("base64url");
  const id = crypto.randomUUID();
  await getDb().insert(invites).values({
    id,
    workspaceId: access.context.workspace.id,
    token,
    role: parsed.data.role,
    email: parsed.data.email?.toLowerCase() ?? null,
    createdBy: access.context.user.id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "members.invite",
    entityType: "invite",
    entityId: id,
    summary: `${access.context.user.name} created a ${parsed.data.role} invite link`,
  });
  refresh();
  return { ok: true, message: "Invite link ready.", inviteUrl: `/invite/${token}` };
}

export async function updateMemberRoleAction(input: {
  membershipId: string;
  role: string;
}): Promise<ActionResult> {
  const parsed = memberRoleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid role." };
  const access = await authorize("members.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const [target] = await getDb()
    .select({
      id: memberships.id,
      role: memberships.role,
      userId: memberships.userId,
      name: users.name,
    })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .where(
      and(
        eq(memberships.id, parsed.data.membershipId),
        eq(memberships.workspaceId, access.context.workspace.id),
      ),
    )
    .limit(1);
  if (!target) return { ok: false, error: "Member not found." };
  if (!canManageMember(access.context.role, target.role)) {
    return { ok: false, error: "You cannot change that member." };
  }

  await getDb()
    .update(memberships)
    .set({ role: parsed.data.role })
    .where(eq(memberships.id, target.id));
  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "member.role_changed",
    entityType: "membership",
    entityId: target.id,
    summary: `${access.context.user.name} changed ${target.name} to ${parsed.data.role}`,
  });
  refresh();
  return { ok: true, message: "Role updated." };
}

export async function removeMemberAction(input: { membershipId: string }): Promise<ActionResult> {
  const parsed = membershipIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid member." };
  const access = await authorize("members.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const [target] = await getDb()
    .select({
      id: memberships.id,
      role: memberships.role,
      userId: memberships.userId,
      name: users.name,
    })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .where(
      and(
        eq(memberships.id, parsed.data.membershipId),
        eq(memberships.workspaceId, access.context.workspace.id),
      ),
    )
    .limit(1);
  if (!target) return { ok: false, error: "Member not found." };
  if (target.userId === access.context.user.id) {
    return { ok: false, error: "You cannot remove yourself." };
  }
  if (!canManageMember(access.context.role, target.role)) {
    return { ok: false, error: "You cannot remove that member." };
  }

  await getDb().delete(memberships).where(eq(memberships.id, target.id));
  await logActivity({
    workspaceId: access.context.workspace.id,
    actorId: access.context.user.id,
    action: "member.removed",
    entityType: "membership",
    entityId: target.id,
    summary: `${access.context.user.name} removed ${target.name}`,
  });
  refresh();
  return { ok: true, message: "Member removed." };
}

export async function acceptInviteAction(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const context = await getAppContext();
  if (!context) redirect(`/login?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`);
  if (context.user.isDemo) {
    redirect(`/invite/${token}?error=${encodeURIComponent("Sign in with GitHub to join a workspace. The demo user cannot accept invites.")}`);
  }

  const db = getDb();
  const [invite] = await db.select().from(invites).where(eq(invites.token, token)).limit(1);
  if (!invite) redirect(`/invite/${token}?error=${encodeURIComponent("This invite does not exist.")}`);
  if (invite.acceptedAt) {
    redirect(`/invite/${token}?error=${encodeURIComponent("This invite has already been used.")}`);
  }
  if (invite.expiresAt.getTime() < Date.now()) {
    redirect(`/invite/${token}?error=${encodeURIComponent("This invite has expired.")}`);
  }
  if (invite.email && invite.email.toLowerCase() !== context.user.email.toLowerCase()) {
    redirect(`/invite/${token}?error=${encodeURIComponent("This invite was sent to a different email.")}`);
  }
  if (invite.role === "owner") {
    redirect(`/invite/${token}?error=${encodeURIComponent("Owner invites are not supported.")}`);
  }

  const [existing] = await db
    .select({ id: memberships.id })
    .from(memberships)
    .where(and(eq(memberships.userId, context.user.id), eq(memberships.workspaceId, invite.workspaceId)))
    .limit(1);

  if (!existing) {
    await db.insert(memberships).values({
      id: crypto.randomUUID(),
      userId: context.user.id,
      workspaceId: invite.workspaceId,
      role: invite.role,
    });
  }
  await db.update(invites).set({ acceptedAt: new Date() }).where(eq(invites.id, invite.id));
  await logActivity({
    workspaceId: invite.workspaceId,
    actorId: context.user.id,
    action: "invite.accepted",
    entityType: "invite",
    entityId: invite.id,
    summary: `${context.user.name} joined as ${invite.role}`,
  });

  const cookieStore = await cookies();
  cookieStore.set(WORKSPACE_COOKIE, invite.workspaceId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  refresh();
  redirect("/");
}

export async function resetDemoAction(): Promise<ActionResult> {
  const access = await authorize("demo.reset");
  if (!access.ok) return { ok: false, error: access.error };
  if (!access.context.workspace.isDemo) {
    return { ok: false, error: "Only the demo workspace can be reset." };
  }
  await seedDatabase();
  refresh();
  return { ok: true, message: "Demo data restored." };
}

export async function deleteWorkspaceAction(formData: FormData) {
  const confirmation = String(formData.get("confirmation") ?? "");
  const access = await authorize("workspace.delete");
  if (!access.ok) redirect(`/settings?error=${encodeURIComponent(access.error)}`);
  if (confirmation !== access.context.workspace.name) {
    redirect(`/settings?error=${encodeURIComponent("Type the workspace name to confirm.")}`);
  }
  await getDb().delete(workspaces).where(eq(workspaces.id, access.context.workspace.id));
  const cookieStore = await cookies();
  cookieStore.delete(WORKSPACE_COOKIE);
  redirect("/welcome");
}
