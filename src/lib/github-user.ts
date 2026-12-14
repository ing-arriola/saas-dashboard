import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { activityLogs, memberships, users, workspaces } from "@/db/schema";
import { findUserByEmail, findUserByGithub, slugTaken } from "@/db/queries";

function slugify(input: string) {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "workspace";
}

async function uniqueSlug(base: string) {
  let slug = slugify(base);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    if (!(await slugTaken(slug))) return slug;
    slug = `${slugify(base)}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${slugify(base)}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function upsertGithubUser(input: {
  githubId: string;
  email: string;
  name: string;
  image: string | null;
}) {
  const existing = await findUserByGithub(input.githubId);
  if (existing) {
    if (existing.isDemo) {
      throw new Error("The demo user cannot be linked to GitHub.");
    }
    await getDb()
      .update(users)
      .set({ name: input.name, image: input.image })
      .where(eq(users.id, existing.id));
    return existing;
  }

  const byEmail = await findUserByEmail(input.email);
  if (byEmail?.isDemo) {
    throw new Error("That email is reserved for the Northstar demo.");
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    const userId = byEmail?.id ?? crypto.randomUUID();
    if (byEmail) {
      await tx
        .update(users)
        .set({ githubId: input.githubId, name: input.name, image: input.image })
        .where(eq(users.id, byEmail.id));
    } else {
      await tx.insert(users).values({
        id: userId,
        email: input.email,
        name: input.name,
        image: input.image,
        githubId: input.githubId,
        isDemo: false,
      });
    }

    const [membership] = await tx
      .select({ id: memberships.id })
      .from(memberships)
      .where(eq(memberships.userId, userId))
      .limit(1);

    if (!membership) {
      const workspaceId = crypto.randomUUID();
      const first = input.name.split(" ")[0] || "Personal";
      const slug = await uniqueSlug(first);
      await tx.insert(workspaces).values({
        id: workspaceId,
        name: `${first}'s workspace`,
        slug,
        isDemo: false,
        plan: "starter",
      });
      await tx.insert(memberships).values({
        id: crypto.randomUUID(),
        userId,
        workspaceId,
        role: "owner",
      });
      await tx.insert(activityLogs).values({
        id: crypto.randomUUID(),
        workspaceId,
        actorId: userId,
        action: "workspace.created",
        entityType: "workspace",
        entityId: workspaceId,
        summary: `${input.name} created the workspace`,
      });
    }

    return {
      id: userId,
      name: input.name,
      email: byEmail?.email ?? input.email,
      image: input.image,
    };
  });
}
