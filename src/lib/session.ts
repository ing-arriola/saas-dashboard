import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { listMemberships } from "@/db/queries";

import { auth } from "./auth";
import {
  DEMO_LOCK_MESSAGE,
  hasPermission,
  isDemoBlocked,
  type Permission,
  type Role,
} from "./rbac";

export const WORKSPACE_COOKIE = "ns_workspace";

export type AppContext = {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    isDemo: boolean;
  };
  workspace: {
    id: string;
    name: string;
    slug: string;
    isDemo: boolean;
    plan: string;
  } | null;
  role: Role | null;
  memberships: {
    workspaceId: string;
    name: string;
    role: Role;
    isDemo: boolean;
  }[];
};

export async function getAppContext(): Promise<AppContext | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  const memberships = await listMemberships(session.user.id);
  if (memberships.length === 0) {
    return {
      user: {
        id: session.user.id,
        name: session.user.name ?? "Member",
        email: session.user.email ?? "",
        image: session.user.image ?? null,
        isDemo: session.user.isDemo,
      },
      workspace: null,
      role: null,
      memberships: [],
    };
  }

  const cookieStore = await cookies();
  const preferred = cookieStore.get(WORKSPACE_COOKIE)?.value;
  const current = memberships.find((item) => item.workspaceId === preferred) ?? memberships[0];
  if (!current) return null;

  return {
    user: {
      id: session.user.id,
      name: session.user.name ?? "Member",
      email: session.user.email ?? "",
      image: session.user.image ?? null,
      isDemo: session.user.isDemo,
    },
    workspace: {
      id: current.workspaceId,
      name: current.name,
      slug: current.slug,
      isDemo: current.isDemo,
      plan: current.plan,
    },
    role: current.role,
    memberships: memberships.map((item) => ({
      workspaceId: item.workspaceId,
      name: item.name,
      role: item.role,
      isDemo: item.isDemo,
    })),
  };
}

export async function requireWorkspace() {
  const context = await getAppContext();
  if (!context?.user.id) redirect("/login");
  if (!context.workspace || !context.role) redirect("/welcome");
  return {
    ...context,
    workspace: context.workspace,
    role: context.role,
  };
}

export async function authorize(permission: Permission) {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, error: "You need to sign in." };
  }
  const context = await getAppContext();
  if (!context?.workspace || !context.role) {
    return { ok: false as const, error: "Create a workspace before continuing." };
  }
  if (!hasPermission(context.role, permission)) {
    return { ok: false as const, error: "You do not have permission to do that." };
  }
  if (isDemoBlocked(context.workspace.isDemo, permission)) {
    return { ok: false as const, error: DEMO_LOCK_MESSAGE };
  }
  return {
    ok: true as const,
    context: {
      ...context,
      workspace: context.workspace,
      role: context.role,
    },
  };
}
