import { and, eq, notInArray } from "drizzle-orm";

import { liveBook } from "@/lib/metrics";

import {
  DEMO_ACTIVITY,
  DEMO_CUSTOMERS,
  DEMO_SERIES,
  DEMO_TICKETS,
  customerIdByCompany,
} from "./demo-data";
import { getDb } from "./index";
import {
  DEMO_ADMIN_ID,
  DEMO_MEMBER_ID,
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_WORKSPACE_ID,
} from "./ids";
import {
  activityLogs,
  customers,
  invites,
  memberships,
  metricSnapshots,
  tickets,
  users,
  workspaces,
} from "./schema";

function monthsAgo(months: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - months, 1));
}

function daysAgo(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(15, 0, 0, 0);
  return date;
}

const actorId = {
  owner: DEMO_USER_ID,
  admin: DEMO_ADMIN_ID,
  member: DEMO_MEMBER_ID,
} as const;

/** Upserts the Helio demo workspace and removes anything created on top of the seed. */
export async function seedDatabase() {
  const db = getDb();
  await db.transaction(async (tx) => {
    await tx
      .insert(users)
      .values({
        id: DEMO_USER_ID,
        name: "Avery Chen",
        email: DEMO_USER_EMAIL,
        image: null,
        isDemo: true,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: { name: "Avery Chen", email: DEMO_USER_EMAIL, isDemo: true, image: null },
      });
    await tx
      .insert(users)
      .values({
        id: DEMO_ADMIN_ID,
        name: "Jordan Blake",
        email: "jordan.blake@helio.example",
        image: null,
        isDemo: false,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: { name: "Jordan Blake", email: "jordan.blake@helio.example", image: null },
      });
    await tx
      .insert(users)
      .values({
        id: DEMO_MEMBER_ID,
        name: "Sam Okonkwo",
        email: "sam.okonkwo@helio.example",
        image: null,
        isDemo: false,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: { name: "Sam Okonkwo", email: "sam.okonkwo@helio.example", image: null },
      });

    await tx
      .insert(workspaces)
      .values({
        id: DEMO_WORKSPACE_ID,
        name: "Helio",
        slug: "helio",
        isDemo: true,
        plan: "scale",
      })
      .onConflictDoUpdate({
        target: workspaces.id,
        set: { name: "Helio", slug: "helio", isDemo: true, plan: "scale" },
      });

    await tx
      .delete(memberships)
      .where(
        and(
          eq(memberships.workspaceId, DEMO_WORKSPACE_ID),
          notInArray(memberships.userId, [DEMO_USER_ID, DEMO_ADMIN_ID, DEMO_MEMBER_ID]),
        ),
      );

    const membershipRows = [
      { id: "44444444-4444-4444-8444-444444444444", userId: DEMO_USER_ID, role: "owner" as const },
      { id: "55555555-5555-4555-8555-555555555555", userId: DEMO_ADMIN_ID, role: "admin" as const },
      { id: "66666666-6666-4666-8666-666666666666", userId: DEMO_MEMBER_ID, role: "member" as const },
    ];
    for (const membership of membershipRows) {
      await tx
        .insert(memberships)
        .values({ ...membership, workspaceId: DEMO_WORKSPACE_ID })
        .onConflictDoUpdate({
          target: memberships.id,
          set: { role: membership.role, userId: membership.userId, workspaceId: DEMO_WORKSPACE_ID },
        });
    }

    await tx.delete(invites).where(eq(invites.workspaceId, DEMO_WORKSPACE_ID));

    await tx
      .delete(tickets)
      .where(
        and(
          eq(tickets.workspaceId, DEMO_WORKSPACE_ID),
          notInArray(
            tickets.id,
            DEMO_TICKETS.map((ticket) => ticket.id),
          ),
        ),
      );

    await tx
      .delete(customers)
      .where(
        and(
          eq(customers.workspaceId, DEMO_WORKSPACE_ID),
          notInArray(
            customers.id,
            DEMO_CUSTOMERS.map((customer) => customer.id),
          ),
        ),
      );

    for (const customer of DEMO_CUSTOMERS) {
      const values = {
        id: customer.id,
        workspaceId: DEMO_WORKSPACE_ID,
        name: customer.name,
        email: customer.email,
        company: customer.company,
        plan: customer.plan,
        status: customer.status,
        mrrCents: customer.mrrCents,
        seats: customer.seats,
        country: customer.country,
        joinedAt: monthsAgo(customer.joinedMonthsAgo),
      };
      await tx.insert(customers).values(values).onConflictDoUpdate({
        target: customers.id,
        set: values,
      });
    }

    for (const ticket of DEMO_TICKETS) {
      const createdAt = daysAgo(ticket.daysAgo);
      const values = {
        id: ticket.id,
        workspaceId: DEMO_WORKSPACE_ID,
        customerId: customerIdByCompany(ticket.company),
        title: ticket.title,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,
        createdBy: DEMO_MEMBER_ID,
        createdAt,
        updatedAt: createdAt,
      };
      await tx.insert(tickets).values(values).onConflictDoUpdate({
        target: tickets.id,
        set: values,
      });
    }

    await tx.delete(metricSnapshots).where(eq(metricSnapshots.workspaceId, DEMO_WORKSPACE_ID));
    await tx.insert(metricSnapshots).values(
      DEMO_SERIES.map((point, index) => ({
        id: crypto.randomUUID(),
        workspaceId: DEMO_WORKSPACE_ID,
        month: monthsAgo(DEMO_SERIES.length - 1 - index),
        mrrCents: point.mrrCents,
        activeCustomers: point.activeCustomers,
        activeUsers: point.activeUsers,
        churnedCustomers: point.churnedCustomers,
        newCustomers: point.newCustomers,
      })),
    );

    await tx.delete(activityLogs).where(eq(activityLogs.workspaceId, DEMO_WORKSPACE_ID));
    await tx.insert(activityLogs).values(
      DEMO_ACTIVITY.map((event) => ({
        id: event.id,
        workspaceId: DEMO_WORKSPACE_ID,
        actorId: actorId[event.actor],
        action: event.action,
        entityType: event.entityType,
        entityId: null,
        summary: event.summary,
        createdAt: daysAgo(event.daysAgo),
      })),
    );
  });
}

export function demoBookMatchesSnapshots() {
  const live = liveBook(DEMO_CUSTOMERS);
  const latest = DEMO_SERIES[DEMO_SERIES.length - 1];
  return (
    live.mrrCents === latest.mrrCents &&
    live.activeCustomers === latest.activeCustomers &&
    live.activeUsers === latest.activeUsers
  );
}
