import { and, desc, eq, ilike, or, sql } from "drizzle-orm";

import type { Role } from "@/lib/rbac";
import type { CustomerStatusFilter, PlanFilter } from "@/lib/search";

import { getDb } from "./index";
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

export async function listMemberships(userId: string) {
  return getDb()
    .select({
      membershipId: memberships.id,
      role: memberships.role,
      workspaceId: workspaces.id,
      name: workspaces.name,
      slug: workspaces.slug,
      isDemo: workspaces.isDemo,
      plan: workspaces.plan,
    })
    .from(memberships)
    .innerJoin(workspaces, eq(memberships.workspaceId, workspaces.id))
    .where(eq(memberships.userId, userId))
    .orderBy(workspaces.name);
}

export async function listCustomerNames(workspaceId: string) {
  return getDb()
    .select({ id: customers.id, company: customers.company })
    .from(customers)
    .where(eq(customers.workspaceId, workspaceId))
    .orderBy(customers.company)
    .limit(40);
}

export async function listCustomers(input: {
  workspaceId: string;
  q: string;
  status: CustomerStatusFilter;
  plan: PlanFilter;
  page: number;
  pageSize: number;
}) {
  const filters = [eq(customers.workspaceId, input.workspaceId)];
  if (input.status !== "all") filters.push(eq(customers.status, input.status));
  if (input.plan !== "all") filters.push(eq(customers.plan, input.plan));
  if (input.q) {
    const pattern = `%${input.q}%`;
    const match = or(
      ilike(customers.company, pattern),
      ilike(customers.name, pattern),
      ilike(customers.email, pattern),
    );
    if (match) filters.push(match);
  }
  const where = and(...filters);
  const db = getDb();
  const [countRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(customers)
    .where(where);
  const rows = await db
    .select()
    .from(customers)
    .where(where)
    .orderBy(desc(customers.mrrCents), customers.company)
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);
  return { total: countRow?.total ?? 0, rows };
}

export async function getCustomer(workspaceId: string, customerId: string) {
  const [customer] = await getDb()
    .select()
    .from(customers)
    .where(and(eq(customers.workspaceId, workspaceId), eq(customers.id, customerId)))
    .limit(1);
  return customer ?? null;
}

export async function listCustomerMetrics(workspaceId: string) {
  return getDb()
    .select({
      status: customers.status,
      mrrCents: customers.mrrCents,
      seats: customers.seats,
    })
    .from(customers)
    .where(eq(customers.workspaceId, workspaceId));
}

export async function listSnapshots(workspaceId: string) {
  return getDb()
    .select()
    .from(metricSnapshots)
    .where(eq(metricSnapshots.workspaceId, workspaceId))
    .orderBy(metricSnapshots.month);
}

export async function listTickets(workspaceId: string) {
  return getDb()
    .select({
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      status: tickets.status,
      priority: tickets.priority,
      customerId: tickets.customerId,
      company: customers.company,
      updatedAt: tickets.updatedAt,
      createdAt: tickets.createdAt,
    })
    .from(tickets)
    .leftJoin(customers, eq(tickets.customerId, customers.id))
    .where(eq(tickets.workspaceId, workspaceId))
    .orderBy(desc(tickets.updatedAt));
}

export async function listCustomerTickets(workspaceId: string, customerId: string) {
  return getDb()
    .select({
      id: tickets.id,
      title: tickets.title,
      status: tickets.status,
      priority: tickets.priority,
    })
    .from(tickets)
    .where(and(eq(tickets.workspaceId, workspaceId), eq(tickets.customerId, customerId)))
    .orderBy(desc(tickets.updatedAt));
}

export async function listActivity(workspaceId: string) {
  return getDb()
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      summary: activityLogs.summary,
      createdAt: activityLogs.createdAt,
      actorName: users.name,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.actorId, users.id))
    .where(eq(activityLogs.workspaceId, workspaceId))
    .orderBy(desc(activityLogs.createdAt))
    .limit(80);
}

export async function listMembers(workspaceId: string) {
  return getDb()
    .select({
      membershipId: memberships.id,
      role: memberships.role,
      userId: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      createdAt: memberships.createdAt,
    })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .where(eq(memberships.workspaceId, workspaceId))
    .orderBy(memberships.createdAt);
}

export async function getInvite(token: string) {
  const [invite] = await getDb()
    .select({
      id: invites.id,
      token: invites.token,
      role: invites.role,
      email: invites.email,
      expiresAt: invites.expiresAt,
      acceptedAt: invites.acceptedAt,
      workspaceId: workspaces.id,
      workspaceName: workspaces.name,
      isDemo: workspaces.isDemo,
    })
    .from(invites)
    .innerJoin(workspaces, eq(invites.workspaceId, workspaces.id))
    .where(eq(invites.token, token))
    .limit(1);
  return invite ?? null;
}

export async function findUserByGithub(githubId: string) {
  const [user] = await getDb().select().from(users).where(eq(users.githubId, githubId)).limit(1);
  return user ?? null;
}

export async function findUserByEmail(email: string) {
  const [user] = await getDb().select().from(users).where(eq(users.email, email)).limit(1);
  return user ?? null;
}

export async function slugTaken(slug: string) {
  const [row] = await getDb()
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.slug, slug))
    .limit(1);
  return Boolean(row);
}

export type MemberRole = Role;
