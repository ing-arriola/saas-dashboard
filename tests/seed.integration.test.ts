import { eq, sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { DEMO_TICKETS } from "@/db/demo-data";
import { closeDb, getDb } from "@/db";
import { DEMO_USER_ID, DEMO_WORKSPACE_ID } from "@/db/ids";
import { customers, tickets } from "@/db/schema";
import { seedDatabase } from "@/db/seed";

const hasDatabase = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabase)("demo seed", () => {
  afterAll(async () => {
    await closeDb();
  });

  it("restores the canonical Helio book and drops extra tickets", async () => {
    await seedDatabase();
    await getDb().insert(tickets).values({
      id: crypto.randomUUID(),
      workspaceId: DEMO_WORKSPACE_ID,
      title: "Temporary recruiter ticket",
      description: "removed on the next demo reset",
      status: "open",
      priority: "low",
      createdBy: DEMO_USER_ID,
    });
    await seedDatabase();

    const db = getDb();
    const [customerCount] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(customers)
      .where(eq(customers.workspaceId, DEMO_WORKSPACE_ID));
    const rows = await db.select().from(tickets).where(eq(tickets.workspaceId, DEMO_WORKSPACE_ID));

    expect(customerCount?.total).toBe(18);
    expect(rows).toHaveLength(DEMO_TICKETS.length);
    expect(rows.some((row) => row.title === "Temporary recruiter ticket")).toBe(false);
  });
});
